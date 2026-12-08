type ErrorBannerProps = { message: string };

const ErrorBanner = ({ message }: ErrorBannerProps) => (
  <div role="alert" className="text-[13px] text-destructive">
    {message}
  </div>
);

export default ErrorBanner;
