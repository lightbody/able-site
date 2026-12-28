import App from "./App";
import { BuiltWithAble } from "./BuiltWithAble";

/** Everything on the page, the same in the browser and in prerender.tsx. */
export function Root() {
  return (
    <>
      <App />
      <BuiltWithAble />
    </>
  );
}
