type ErrorBannerProps = { message: string };

const ErrorBanner = ({ message }: ErrorBannerProps) => (
  <div
    role="alert"
    className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800"
  >
    {message}
  </div>
);

export default ErrorBanner;
