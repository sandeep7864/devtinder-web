const Footer = () => {
  return (
    <footer className="bg-base-300 border-t border-base-content/10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Application branding */}

          <div className="flex flex-col items-center sm:items-start gap-2">
            <div className="flex items-center gap-2">
              <img src="/favicon.svg" alt="" className="w-7 h-7 rounded-lg" />

              <span className="font-bold text-lg">
                DevConnect <span className="text-primary">AI</span>
              </span>
            </div>

            <p className="text-xs opacity-60 text-center sm:text-left">
              Connect. Collaborate. Build smarter.
            </p>
          </div>

          {/* Source code links */}

          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <a
              href="https://github.com/sandeep7864/devconnect-ai-frontend"
              target="_blank"
              rel="noopener noreferrer"
              className="link link-hover"
            >
              Frontend
            </a>

            <a
              href="https://github.com/sandeep7864/devconnect-ai-backend"
              target="_blank"
              rel="noopener noreferrer"
              className="link link-hover"
            >
              Backend
            </a>

            <a
              href="https://github.com/sandeep7864"
              target="_blank"
              rel="noopener noreferrer"
              className="link link-hover"
            >
              GitHub
            </a>
          </div>
        </div>

        <div className="divider my-3" />

        <p className="text-xs opacity-60 text-center">
          © {new Date().getFullYear()} DevConnect AI. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
