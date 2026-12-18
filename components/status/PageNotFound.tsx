import Link from "next/link";
import Shelf from "./Shelf";
import "./status.css";

/** The 404 screen: an address that does not exist. */
export default function PageNotFound() {
  return (
    <div className="st">
      <div className="st-wrap">
        <Shelf gap="404" />
        <h1>This page isn’t on our shelves</h1>
        <p className="st-lead">The link may be mistyped, or the page has moved. Check the address, or head back to the shop.</p>
        <div className="st-row">
          <Link href="/" className="st-btn">Back to home</Link>
          <Link href="/products" className="st-btn ghost">Browse all products</Link>
        </div>
      </div>
    </div>
  );
}
