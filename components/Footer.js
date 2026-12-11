import { ChurchFooter } from "./ChurchChrome";
export default function Footer() {
  return (
    <>
      <ChurchFooter />
      <footer className="blog-only">
        <div>© {new Date().getFullYear()} Olive Tree</div>
        <div className="church">퍼듀한인장로교회</div>
      </footer>
    </>
  );
}
