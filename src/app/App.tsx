import { usePath } from "./router";
import { ScreenRoute } from "./routes/screen";
import { JoinRoute } from "./routes/join";
import { OperatorRoute } from "./routes/operator";
import { VerifyRoute } from "./routes/verify";
import { HomeRoute } from "./routes/home";
import { BrandRoute } from "./routes/brand";

export function App() {
  const path = usePath();
  if (path.startsWith("/screen")) return <ScreenRoute />;
  if (path.startsWith("/join")) return <JoinRoute />;
  if (path.startsWith("/brand")) return <BrandRoute />;
  if (path.startsWith("/operator")) return <OperatorRoute />;
  const verify = path.match(/^\/verify\/([^/]+)/);
  if (verify) return <VerifyRoute id={decodeURIComponent(verify[1])} />;
  return <HomeRoute />;
}
