import { Header } from "../_components/header";

export default function Admin() {
  return (
    <>
      <Header>
        <div>
          <h5 className="font-semibold text-lg">Welcome Back</h5>
          <p className="text-gray-500 text-sm">
            All your admin insights are bellow
          </p>
        </div>
      </Header>
      <div className="p-6">
        <h1>Home page</h1>
      </div>
    </>
  );
}
