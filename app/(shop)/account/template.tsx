import "./account-fix.css";

/** Wraps every /account page (profile, password, addresses, orders, wishlist...). Adds no layout of its own. */
export default function AccountTemplate({ children }: { children: React.ReactNode }) {
  return <div className="acct-fix" style={{ display: "contents" }}>{children}</div>;
}
