import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-24">
      <h1 className="text-4xl">We could not find that page</h1>
      <p className="mt-3 text-muted">The product may have moved. The full catalogue is one click away.</p>
      <Link href="/products" className="btn btn-primary mt-8">Browse all products</Link>
    </div>
  );
}
