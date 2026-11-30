// MEGA stores files encrypted, so mpv cannot read them itself. This small server runs on this computer
// only: it fetches the parts mpv asks for, decrypts them in memory and hands them over.
// It is compiled by mega.ps1 with the C# compiler built into Windows (C# 5).
using System;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;

public class MegaStream
{
    const int SegmentSize = 4 * 1024 * 1024; // asked from MEGA at a time

    readonly string source;
    readonly long size;
    readonly byte[] key = new byte[16];
    readonly byte[] nonce = new byte[8];
    readonly string path; // random, so nothing else on the computer can guess the address
    TcpListener listener;
    volatile bool stopped;

    public MegaStream(string source, long size, string fileKey)
    {
        byte[] raw = Decode(fileKey);
        if (raw.Length != 32) throw new ArgumentException("This is not a MEGA file key.");
        for (int i = 0; i < 16; i++) key[i] = (byte)(raw[i] ^ raw[i + 16]);
        Array.Copy(raw, 16, nonce, 0, 8);
        this.source = source;
        this.size = size;
        byte[] random = new byte[16];
        using (RandomNumberGenerator generator = RandomNumberGenerator.Create()) generator.GetBytes(random);
        path = "/" + BitConverter.ToString(random).Replace("-", "").ToLowerInvariant();
        ServicePointManager.SecurityProtocol |= SecurityProtocolType.Tls12;
        ServicePointManager.DefaultConnectionLimit = 16;
    }

    static byte[] Decode(string text)
    {
        string plain = text.Replace('-', '+').Replace('_', '/');
        return Convert.FromBase64String(plain.PadRight((plain.Length + 3) / 4 * 4, '='));
    }

    /// The file's name, from attributes encrypted with the same key; null when the key does not fit.
    public string Name(string attributes)
    {
        byte[] data = Decode(attributes);
        using (Aes aes = Aes.Create())
        {
            aes.Mode = CipherMode.CBC;
            aes.Padding = PaddingMode.None;
            aes.Key = key;
            aes.IV = new byte[16];
            using (ICryptoTransform decryptor = aes.CreateDecryptor())
            {
                string text = Encoding.UTF8.GetString(decryptor.TransformFinalBlock(data, 0, data.Length));
                if (!text.StartsWith("MEGA{", StringComparison.Ordinal)) return null;
                Match name = Regex.Match(text, "\"n\"\\s*:\\s*\"((?:[^\"\\\\]|\\\\.)*)\"");
                return name.Success ? Regex.Unescape(name.Groups[1].Value) : "";
            }
        }
    }

    /// Asks MEGA for the first bytes: null when the file can be fetched, else the reason.
    public string Check()
    {
        try
        {
            using (WebResponse response = Request(0, Math.Min(size, 16) - 1).GetResponse()) return null;
        }
        catch (WebException error)
        {
            HttpWebResponse response = error.Response as HttpWebResponse;
            if (response != null && (int)response.StatusCode == 509)
                return "MEGA's download limit for your connection is used up. Try again later.";
            return "MEGA did not send the file: " + error.Message;
        }
    }

    /// Starts serving and returns the address for the player.
    public string Start()
    {
        listener = new TcpListener(IPAddress.Loopback, 0);
        listener.Start();
        Thread thread = new Thread(Accept);
        thread.IsBackground = true;
        thread.Start();
        return "http://127.0.0.1:" + ((IPEndPoint)listener.LocalEndpoint).Port + path;
    }

    public void Stop()
    {
        stopped = true;
        listener.Stop();
    }

    void Accept()
    {
        while (!stopped)
        {
            TcpClient client;
            try { client = listener.AcceptTcpClient(); }
            catch (Exception) { return; } // stopped
            Thread thread = new Thread(Serve);
            thread.IsBackground = true;
            thread.Start(client);
        }
    }

    void Serve(object state)
    {
        using (TcpClient client = (TcpClient)state)
        {
            try { Answer(client.GetStream()); }
            catch (Exception) { } // the player drops connections whenever it seeks
        }
    }

    void Answer(NetworkStream net)
    {
        net.ReadTimeout = 30000;
        StringBuilder head = new StringBuilder();
        while (head.Length < 16384 && !head.ToString().EndsWith("\r\n\r\n", StringComparison.Ordinal))
        {
            int next = net.ReadByte();
            if (next < 0) return;
            head.Append((char)next);
        }
        string[] lines = head.ToString().Split(new[] { "\r\n" }, StringSplitOptions.None);
        string[] request = lines[0].Split(' ');
        if (request.Length < 2 || request[1] != path || (request[0] != "GET" && request[0] != "HEAD"))
        {
            Reply(net, "404 Not Found", 0, null);
            return;
        }

        long first = 0, last = size - 1;
        bool partial = false;
        foreach (string line in lines)
        {
            Match range = Regex.Match(line, "^Range:\\s*bytes=(\\d*)-(\\d*)\\s*$", RegexOptions.IgnoreCase);
            if (!range.Success) continue;
            string from = range.Groups[1].Value, to = range.Groups[2].Value;
            if (from.Length > 0)
            {
                first = long.Parse(from);
                if (to.Length > 0) last = Math.Min(last, long.Parse(to));
            }
            else if (to.Length > 0) first = Math.Max(0, size - long.Parse(to)); // the last N bytes
            else continue;
            partial = true;
        }
        if (first > last)
        {
            Reply(net, "416 Range Not Satisfiable", 0, "Content-Range: bytes */" + size);
            return;
        }
        Reply(net, partial ? "206 Partial Content" : "200 OK", last - first + 1,
            partial ? "Content-Range: bytes " + first + "-" + last + "/" + size : null);
        if (request[0] == "GET") Copy(net, first, last);
    }

    static void Reply(Stream net, string status, long length, string extra)
    {
        string head = "HTTP/1.1 " + status + "\r\nContent-Type: application/octet-stream\r\nAccept-Ranges: bytes\r\n" +
            "Content-Length: " + length + "\r\nConnection: close\r\n" + (extra == null ? "" : extra + "\r\n") + "\r\n";
        byte[] bytes = Encoding.ASCII.GetBytes(head);
        net.Write(bytes, 0, bytes.Length);
    }

    HttpWebRequest Request(long first, long last)
    {
        HttpWebRequest request = (HttpWebRequest)WebRequest.Create(source + "/" + first + "-" + last);
        request.Timeout = 30000;
        request.ReadWriteTimeout = 30000;
        return request;
    }

    /// Sends bytes first..last of the decrypted file. A connection that MEGA drops (a long pause,
    /// for example) is opened again from the same place.
    void Copy(Stream player, long first, long last)
    {
        byte[] buffer = new byte[64 * 1024];
        long at = first;
        int failures = 0;
        while (at <= last && !stopped && failures < 5)
        {
            long end = Math.Min(last, at + SegmentSize - 1);
            long before = at;
            try
            {
                using (WebResponse response = Request(at, end).GetResponse())
                using (Stream mega = response.GetResponseStream())
                {
                    while (at <= end)
                    {
                        int count = mega.Read(buffer, 0, (int)Math.Min(buffer.Length, end - at + 1));
                        if (count <= 0) break;
                        Decrypt(buffer, count, at);
                        try { player.Write(buffer, 0, count); }
                        catch (IOException) { return; } // the player left
                        at += count;
                    }
                }
            }
            catch (WebException) { }
            catch (IOException) { }
            failures = at > before ? 0 : failures + 1;
            if (failures > 0) Thread.Sleep(1000 * failures);
        }
    }

    /// AES in counter mode: the key stream of any position can be made on its own, which allows seeking.
    void Decrypt(byte[] data, int count, long position)
    {
        long block = position / 16;
        int skip = (int)(position % 16);
        byte[] counters = new byte[(skip + count + 15) / 16 * 16];
        for (int offset = 0; offset < counters.Length; offset += 16, block++)
        {
            Array.Copy(nonce, 0, counters, offset, 8);
            for (int i = 0; i < 8; i++) counters[offset + 15 - i] = (byte)(block >> (8 * i));
        }
        byte[] stream = new byte[counters.Length];
        using (Aes aes = Aes.Create())
        {
            aes.Mode = CipherMode.ECB;
            aes.Padding = PaddingMode.None;
            aes.Key = key;
            using (ICryptoTransform encryptor = aes.CreateEncryptor())
                encryptor.TransformBlock(counters, 0, counters.Length, stream, 0);
        }
        for (int i = 0; i < count; i++) data[i] ^= stream[skip + i];
    }
}
