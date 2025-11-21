import { NextResponse } from "next/server";

export async function GET() {
  try {
    const res = await fetch("https://jsonplaceholder.typicode.com/posts");

    if (!res.ok) {
      throw new Error("Failed to fetch posts");
    }

    const data = await res.json();

    const processedData = data.slice(0, 5).map((post: any) => ({
      ...post,
      title: `[LOCAL API] ${post.title}`,
    }));

    return NextResponse.json(processedData);
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
