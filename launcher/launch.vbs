Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
currentDir = fso.GetParentFolderName(WScript.ScriptFullName)
ps1Path = fso.BuildPath(currentDir, "launch.ps1")

arg = ""
If WScript.Arguments.Count > 0 Then arg = WScript.Arguments(0)
' A quote could add extra parameters to the command below, and a real link never contains one
If InStr(arg, Chr(34)) > 0 Then WScript.Quit 1

sh.Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File """ & ps1Path & """ """ & arg & """", 0, False
