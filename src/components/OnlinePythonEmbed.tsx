"use client";

export default function OnlinePythonEmbed({
  width = "100%",
  height = "500px",
}: {
  width?: string;
  height?: string;
}) {
  return (
    <iframe
      src="https://www.online-python.com/"
      width={width}
      height={height}
      frameBorder="0"
      allowFullScreen
      className="rounded shadow-md"
    />
  );
}
