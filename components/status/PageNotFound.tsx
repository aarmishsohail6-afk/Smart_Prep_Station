import HoopGame from "./HoopGame";
import "./status.css";

/** The 404 screen: an address that does not exist. Same page, with a small hoop game to play while you are here. */
export default function PageNotFound() {
  return (
    <div className="st">
      <HoopGame />
    </div>
  );
}
