"use client";
import { useEffect, useState } from "react";

export default function Home() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("http://localhost:8000/")
      .then((res) => res.json())
      .then((data) => setMessage(data.message))
      .catch((err) => console.error("Error fetching data:", err));
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-4xl font-bold mb-4">Next.js + FastAPI</h1>
      <div className="p-6 bg-gray-800 text-white rounded-lg">
        <p><strong>Message from Backend:</strong> {message || "Loading..."}</p>
      </div>
    </main>
  );
}