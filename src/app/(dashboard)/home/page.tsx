import { Header } from "../_components/header";

export default function Home() {
  return (
    <>
      <Header>
        <div>
          <h5 className="font-semibold text-lg">Welcome William</h5>
          <p className="text-gray-500 text-sm">
            Let&apos;s Learn something new today!
          </p>
        </div>
      </Header>
      <div className="p-6">
        <h1>Home page</h1>
      </div>
    </>
  );
}
