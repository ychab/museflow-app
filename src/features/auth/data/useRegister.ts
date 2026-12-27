import { useMutation } from "@tanstack/react-query";

import { toFailure } from "../../../api/failure.ts";
import type { UserRegisterRequest } from "../../../api/generated/museflow.schemas.ts";
import { userRegister } from "../../../api/generated/museflow.ts";

/** Asks for the email that holds the link. The API answers the same whether the address has an account or not. */
export function useRegister() {
  const { mutate, isPending, isSuccess, error } = useMutation({
    mutationFn: (registration: UserRegisterRequest) => userRegister(registration),
  });

  return { register: mutate, isPending, isSent: isSuccess, failure: error && toFailure(error) };
}
