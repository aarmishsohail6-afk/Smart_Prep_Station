
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/lib/emails/OrderStatusEmail.tsx", "utf8");

const oldTimeline = `      {/* Visual status timeline */}
      {!isCancelled && (
        <table width="100%" cellPadding="0" cellSpacing="0" style={{ margin: "20px 0" }}>
          <tr>
            {STATUS_FLOW.map((s, i) => (
              <td key={s} style={{ textAlign: "center" as const, width: \`\${100 / STATUS_FLOW.length}%\` }}>
                <div
                  style={{
                    width: "24px",
                    height: "24px",
                    borderRadius: "50%",
                    backgroundColor: i <= currentIndex ? "#F7FF00" : "#232161",
                    margin: "0 auto",
                    lineHeight: "24px",
                    fontSize: "11px",
                    fontWeight: "bold",
                    color: i <= currentIndex ? "#0C064D" : "#8B8B8B",
                  }}
                >
                  {i + 1}
                </div>
                <Text style={{ fontSize: "10px", color: i <= currentIndex ? "#FFFFFF" : "#8B8B8B", margin: "4px 0 0" }}>
                  {s}
                </Text>
              </td>
            ))}
          </tr>
        </table>
      )}`;

const newTimeline = `      {/* Visual status timeline */}
      {!isCancelled && (
        <table width="100%" cellPadding="0" cellSpacing="0" style={{ margin: "20px 0", maxWidth: "300px" }}>
          <tbody>
            {STATUS_FLOW.map((s, i) => {
              const isCompleted = i <= currentIndex;
              const isLast = i === STATUS_FLOW.length - 1;
              return (
                <tr key={s}>
                  <td style={{ width: "40px", verticalAlign: "top", textAlign: "center", padding: "0" }}>
                    <div
                      style={{
                        width: "28px",
                        height: "28px",
                        borderRadius: "50%",
                        backgroundColor: isCompleted ? "#F7FF00" : "#232161",
                        margin: "0 auto",
                        lineHeight: "28px",
                        fontSize: "12px",
                        fontWeight: "bold",
                        color: isCompleted ? "#0C064D" : "#8B8B8B",
                      }}
                    >
                      {i + 1}
                    </div>
                    {!isLast && (
                      <div
                        style={{
                          width: "2px",
                          height: "24px",
                          backgroundColor: i < currentIndex ? "#F7FF00" : "#232161",
                          margin: "4px auto",
                        }}
                      />
                    )}
                  </td>
                  <td style={{ verticalAlign: "top", paddingLeft: "16px", paddingTop: "4px", paddingBottom: "16px" }}>
                    <Text style={{ fontSize: "15px", fontWeight: "bold", color: isCompleted ? "#FFFFFF" : "#8B8B8B", margin: "0" }}>
                      {s}
                    </Text>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}`;

const fileNorm = code.replace(/\r\n/g, "\\n");
const oldNorm = oldTimeline.replace(/\r\n/g, "\\n");
if (fileNorm.includes(oldNorm)) {
    fs.writeFileSync("c:/Users/sohail/Desktop/trendify/lib/emails/OrderStatusEmail.tsx", fileNorm.replace(oldNorm, newTimeline));
    console.log("Success");
} else {
    console.log("Failed to find block");
}

