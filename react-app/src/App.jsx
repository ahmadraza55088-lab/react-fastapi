import UserForm from "./components/Books";
import "./App.css";
import { Toast } from "@heroui/react";

function App() {
  return (
    <>
      <Toast.Provider placement="top end" />
      <div className="container">
        <UserForm />
      </div>
    </>
  );
}

export default App;
