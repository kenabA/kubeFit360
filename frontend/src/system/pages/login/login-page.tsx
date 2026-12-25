import { LoginWrapper, LoginForm } from "../../components/index";
import { DemoLogin } from "./demo-login";

export default function Login() {
  return (
    <LoginWrapper>
      <LoginForm />
      <DemoLogin />
    </LoginWrapper>
  );
}
