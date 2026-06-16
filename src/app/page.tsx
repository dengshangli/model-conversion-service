export default function Home() {
  return (
    <main style={{ padding: "2rem", fontFamily: "system-ui, sans-serif" }}>
      <h1>Model Conversion Service</h1>
      <p>
        Proxy API that rewrites paths ending with <code>/responses</code> to{" "}
        <code>/chat/completions</code>.
      </p>
      <p>
        Example: <code>POST /v1/responses</code> →{" "}
        <code>https://integrate.api.nvidia.com/v1/chat/completions</code>
      </p>
    </main>
  );
}
