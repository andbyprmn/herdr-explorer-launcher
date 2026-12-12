using System;
using System.Diagnostics;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;

static class Program
{
    [DllImport("user32.dll")]
    static extern bool SetForegroundWindow(IntPtr h);

    [DllImport("user32.dll")]
    static extern bool ShowWindow(IntPtr h, int cmd);

    [DllImport("user32.dll")]
    static extern bool IsIconic(IntPtr h);

    static string AppExe()
    {
        string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
        string p = Path.Combine(local, "Programs", "herdr-app", "herdr-app.exe");
        return File.Exists(p) ? p : "herdr-app.exe";
    }

    static string Quote(string a)
    {
        if (a.Length > 0 && a.IndexOfAny(new char[] { ' ', '\t', '"' }) < 0) return a;
        StringBuilder sb = new StringBuilder();
        sb.Append('"');
        int slashes = 0;
        foreach (char c in a)
        {
            if (c == '\\') { slashes++; continue; }
            if (c == '"') { sb.Append('\\', slashes * 2 + 1); sb.Append('"'); slashes = 0; continue; }
            sb.Append('\\', slashes); slashes = 0; sb.Append(c);
        }
        sb.Append('\\', slashes * 2);
        sb.Append('"');
        return sb.ToString();
    }

    // Asks the running Herdr window for a new tab. False when it fails or takes too long.
    static bool NewTab(string app, string args)
    {
        try
        {
            ProcessStartInfo psi = new ProcessStartInfo(app, args);
            psi.UseShellExecute = false;
            psi.CreateNoWindow = true;
            using (Process p = Process.Start(psi))
            {
                if (!p.WaitForExit(15000)) { try { p.Kill(); } catch (Exception) { } return false; }
                return p.ExitCode == 0;
            }
        }
        catch (Exception) { return false; }
    }

    static void BringToFront()
    {
        foreach (Process p in Process.GetProcessesByName("herdr-app"))
        {
            IntPtr h = p.MainWindowHandle;
            if (h == IntPtr.Zero) continue;
            if (IsIconic(h)) ShowWindow(h, 9);
            SetForegroundWindow(h);
            return;
        }
    }

    static int Main(string[] argv)
    {
        string app = AppExe();
        StringBuilder args = new StringBuilder("do tab.new --folder ");
        args.Append(Quote(Environment.CurrentDirectory));
        foreach (string a in argv) { args.Append(' '); args.Append(Quote(a)); }

        bool ok = NewTab(app, args.ToString());
        if (!ok)
        {
            // The window is probably closed: start it, then retry for about 20 seconds.
            try
            {
                ProcessStartInfo psi = new ProcessStartInfo(app);
                psi.UseShellExecute = false;
                Process.Start(psi);
            }
            catch (Exception) { return 1; }
            for (int i = 0; i < 10 && !ok; i++)
            {
                Thread.Sleep(2000);
                ok = NewTab(app, args.ToString());
            }
        }
        BringToFront();
        return ok ? 0 : 1;
    }
}
