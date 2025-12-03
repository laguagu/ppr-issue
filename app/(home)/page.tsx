import { connection } from "next/server";
import { Suspense } from "react";

async function AsyncContent() {
  await connection();
  const data = await fetch("https://jsonplaceholder.typicode.com/posts/1", {
    cache: "no-store",
  }).then((r) => r.json());
  return <div>Title: {data.title}</div>;
}

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AsyncContent />
    </Suspense>
  );
}

