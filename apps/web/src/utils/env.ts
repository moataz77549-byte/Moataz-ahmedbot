
export const getEnv = () => {
  const NEXT_PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL;

  if (!NEXT_PUBLIC_API_URL) {
    throw new Error("Missing environment variable: NEXT_PUBLIC_API_URL");
  }

  return {
    NEXT_PUBLIC_API_URL,
  };
};

type Env = ReturnType<typeof getEnv>;

let env: Env | undefined;

export const envClient = (): Env => {
  if (!env) {
    env = getEnv();
  }
  return env;
};
