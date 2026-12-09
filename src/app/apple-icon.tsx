import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 38,
          background: "linear-gradient(135deg, #128749 0%, #084c27 100%)",
          color: "#ffffff",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            fontSize: 82,
            fontWeight: 900,
            fontStyle: "italic",
            letterSpacing: -4,
            lineHeight: 1,
          }}
        >
          JT
        </div>
        <div
          style={{
            marginTop: 8,
            width: 96,
            height: 6,
            borderRadius: 999,
            background: "#a7f3d0",
          }}
        />
      </div>
    ),
    {
      ...size,
    }
  );
}
