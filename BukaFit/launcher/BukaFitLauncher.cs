using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;

namespace BukaFitLauncher
{
    internal static class Program
    {
        private static readonly Dictionary<string, string> MimeTypes = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            { ".html", "text/html; charset=utf-8" },
            { ".css", "text/css; charset=utf-8" },
            { ".js", "application/javascript; charset=utf-8" },
            { ".json", "application/json; charset=utf-8" },
            { ".txt", "text/plain; charset=utf-8" },
            { ".md", "text/plain; charset=utf-8" },
            { ".jpg", "image/jpeg" },
            { ".jpeg", "image/jpeg" },
            { ".png", "image/png" },
            { ".gif", "image/gif" },
            { ".svg", "image/svg+xml" },
            { ".webp", "image/webp" },
            { ".ico", "image/x-icon" }
        };

        private static volatile bool isRunning = true;

        public static int Main(string[] args)
        {
            Console.OutputEncoding = Encoding.UTF8;
            bool noBrowser = HasArgument(args, "--no-browser");

            string root = AppDomain.CurrentDomain.BaseDirectory;
            string indexPath = Path.Combine(root, "index.html");

            if (!File.Exists(indexPath))
            {
                Console.WriteLine("Не найден index.html рядом с BukaFit.exe.");
                Console.WriteLine("Запускайте exe из папки, где лежат файлы сайта.");
                Console.ReadLine();
                return 1;
            }

            TcpListener listener = null;
            int port = FindFreePort(8000, 8099, out listener);

            if (listener == null)
            {
                Console.WriteLine("Не удалось найти свободный порт 8000-8099.");
                Console.ReadLine();
                return 1;
            }

            string url = "http://localhost:" + port + "/";
            string adminUrl = url + "admin.html";

            Console.CancelKeyPress += delegate(object sender, ConsoleCancelEventArgs cancelArgs)
            {
                cancelArgs.Cancel = true;
                isRunning = false;
                try
                {
                    listener.Stop();
                }
                catch
                {
                }
            };

            Console.WriteLine("BukaFit запущен.");
            Console.WriteLine("Сайт: " + url);
            Console.WriteLine("Админ-панель: " + adminUrl);
            Console.WriteLine("PIN админ-панели: 2026");
            Console.WriteLine("Закройте это окно или нажмите Ctrl+C, чтобы остановить сервер.");

            if (!noBrowser)
            {
                OpenBrowser(url);
            }

            while (isRunning)
            {
                try
                {
                    TcpClient client = listener.AcceptTcpClient();
                    ThreadPool.QueueUserWorkItem(delegate { HandleClient(client, root); });
                }
                catch
                {
                    if (isRunning)
                    {
                        Console.WriteLine("Сервер остановлен из-за ошибки.");
                    }

                    break;
                }
            }

            try
            {
                listener.Stop();
            }
            catch
            {
            }

            return 0;
        }

        private static bool HasArgument(string[] args, string expected)
        {
            if (args == null)
            {
                return false;
            }

            for (int i = 0; i < args.Length; i++)
            {
                if (String.Equals(args[i], expected, StringComparison.OrdinalIgnoreCase))
                {
                    return true;
                }
            }

            return false;
        }

        private static int FindFreePort(int startPort, int endPort, out TcpListener listener)
        {
            listener = null;

            for (int port = startPort; port <= endPort; port++)
            {
                try
                {
                    TcpListener testListener = new TcpListener(IPAddress.Loopback, port);
                    testListener.Start(100);
                    listener = testListener;
                    return port;
                }
                catch
                {
                }
            }

            return -1;
        }

        private static void OpenBrowser(string url)
        {
            try
            {
                ProcessStartInfo info = new ProcessStartInfo(url);
                info.UseShellExecute = true;
                Process.Start(info);
            }
            catch
            {
                Console.WriteLine("Не удалось открыть браузер автоматически. Откройте вручную: " + url);
            }
        }

        private static void HandleClient(TcpClient client, string root)
        {
            using (client)
            {
                NetworkStream stream = client.GetStream();
                StreamReader reader = new StreamReader(stream, Encoding.ASCII, false, 1024, true);
                string requestLine = reader.ReadLine();

                if (String.IsNullOrWhiteSpace(requestLine))
                {
                    return;
                }

                string[] parts = requestLine.Split(' ');

                if (parts.Length < 2)
                {
                    SendText(stream, 400, "Bad Request", "Некорректный запрос.");
                    return;
                }

                string method = parts[0].ToUpperInvariant();

                if (method != "GET" && method != "HEAD")
                {
                    SendText(stream, 405, "Method Not Allowed", "Метод не поддерживается.");
                    return;
                }

                string rawPath = parts[1];
                int queryIndex = rawPath.IndexOf('?');

                if (queryIndex >= 0)
                {
                    rawPath = rawPath.Substring(0, queryIndex);
                }

                string relativePath = Uri.UnescapeDataString(rawPath).TrimStart('/');

                if (String.IsNullOrEmpty(relativePath))
                {
                    relativePath = "index.html";
                }

                relativePath = relativePath.Replace('/', Path.DirectorySeparatorChar);
                string fullRoot = Path.GetFullPath(root);

                if (!fullRoot.EndsWith(Path.DirectorySeparatorChar.ToString()))
                {
                    fullRoot += Path.DirectorySeparatorChar;
                }

                string fullPath = Path.GetFullPath(Path.Combine(fullRoot, relativePath));

                if (!fullPath.StartsWith(fullRoot, StringComparison.OrdinalIgnoreCase))
                {
                    SendText(stream, 403, "Forbidden", "Доступ запрещен.");
                    return;
                }

                if (Directory.Exists(fullPath))
                {
                    fullPath = Path.Combine(fullPath, "index.html");
                }

                if (!File.Exists(fullPath))
                {
                    SendText(stream, 404, "Not Found", "Файл не найден.");
                    return;
                }

                SendFile(stream, fullPath, method == "HEAD");
            }
        }

        private static void SendFile(Stream stream, string path, bool headersOnly)
        {
            byte[] content = File.ReadAllBytes(path);
            string extension = Path.GetExtension(path);
            string contentType;

            if (!MimeTypes.TryGetValue(extension, out contentType))
            {
                contentType = "application/octet-stream";
            }

            WriteHeaders(stream, 200, "OK", contentType, content.Length);

            if (!headersOnly)
            {
                stream.Write(content, 0, content.Length);
            }
        }

        private static void SendText(Stream stream, int code, string status, string text)
        {
            byte[] content = Encoding.UTF8.GetBytes(text);
            WriteHeaders(stream, code, status, "text/plain; charset=utf-8", content.Length);
            stream.Write(content, 0, content.Length);
        }

        private static void WriteHeaders(Stream stream, int code, string status, string contentType, int contentLength)
        {
            string headers =
                "HTTP/1.1 " + code + " " + status + "\r\n" +
                "Content-Type: " + contentType + "\r\n" +
                "Content-Length: " + contentLength + "\r\n" +
                "Cache-Control: no-cache\r\n" +
                "Connection: close\r\n" +
                "\r\n";

            byte[] headerBytes = Encoding.UTF8.GetBytes(headers);
            stream.Write(headerBytes, 0, headerBytes.Length);
        }
    }
}
