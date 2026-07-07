import { authRepository } from "./auth.repository";
import {
  authService,
  EmailAlreadyInUseError,
  EmailNotVerifiedError,
  InvalidCredentialsError,
  WeakPasswordError,
} from "./auth.service";
import { signAuthToken } from "./jwt";
import { sendVerificationEmail } from "../../email/mailer";
import { hashPassword, verifyPassword } from "./password";

jest.mock("./auth.repository");
jest.mock("./password");
jest.mock("./jwt");
jest.mock("../../email/mailer");

const mockedAuthRepository = authRepository as jest.Mocked<typeof authRepository>;
const mockedHashPassword = hashPassword as jest.MockedFunction<typeof hashPassword>;
const mockedVerifyPassword = verifyPassword as jest.MockedFunction<typeof verifyPassword>;
const mockedSignAuthToken = signAuthToken as jest.MockedFunction<typeof signAuthToken>;

beforeEach(() => {
  jest.clearAllMocks();
});

describe("authService.signup", () => {
  it("rejects a password shorter than 8 characters", async () => {
    await expect(authService.signup("user@example.com", "short")).rejects.toBeInstanceOf(
      WeakPasswordError
    );
    expect(mockedAuthRepository.createUser).not.toHaveBeenCalled();
  });

  it("rejects signup when the email is already in use, case-insensitively", async () => {
    mockedAuthRepository.findUserByEmail.mockResolvedValue({ id: 1 } as any);

    await expect(
      authService.signup("User@Example.com", "password123")
    ).rejects.toBeInstanceOf(EmailAlreadyInUseError);
  });

  it("normalizes the email, hashes the password, creates the user, and sends a verification email", async () => {
    mockedAuthRepository.findUserByEmail.mockResolvedValue(null);
    mockedHashPassword.mockResolvedValue("hashed-password");
    mockedAuthRepository.createUser.mockResolvedValue({ id: 1, email: "user@example.com" } as any);
    mockedAuthRepository.createVerificationToken.mockResolvedValue({} as any);

    await authService.signup("  User@Example.com  ", "password123");

    expect(mockedAuthRepository.createUser).toHaveBeenCalledWith(
      "user@example.com",
      "hashed-password"
    );
    expect(sendVerificationEmail).toHaveBeenCalledTimes(1);
  });
});

describe("authService.login", () => {
  it("rejects when no account exists for the email", async () => {
    mockedAuthRepository.findUserByEmail.mockResolvedValue(null);

    await expect(
      authService.login("nobody@example.com", "password123")
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
  });

  it("rejects an incorrect password", async () => {
    mockedAuthRepository.findUserByEmail.mockResolvedValue({
      id: 1,
      password_hash: "hash",
      email_verified_at: "2024-01-01",
    } as any);
    mockedVerifyPassword.mockResolvedValue(false);

    await expect(
      authService.login("user@example.com", "wrong-password")
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
  });

  it("rejects login for an unverified account", async () => {
    mockedAuthRepository.findUserByEmail.mockResolvedValue({
      id: 1,
      password_hash: "hash",
      email_verified_at: null,
    } as any);
    mockedVerifyPassword.mockResolvedValue(true);

    await expect(
      authService.login("user@example.com", "password123")
    ).rejects.toBeInstanceOf(EmailNotVerifiedError);
  });

  it("issues a token for a verified user with the correct password", async () => {
    mockedAuthRepository.findUserByEmail.mockResolvedValue({
      id: 1,
      email: "user@example.com",
      password_hash: "hash",
      email_verified_at: "2024-01-01",
    } as any);
    mockedVerifyPassword.mockResolvedValue(true);
    mockedSignAuthToken.mockReturnValue("signed-jwt");

    const token = await authService.login("user@example.com", "password123");

    expect(token).toBe("signed-jwt");
  });
});
