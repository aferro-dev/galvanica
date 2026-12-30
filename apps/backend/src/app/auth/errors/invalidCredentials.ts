import { HttpStatusEnum, ErrorCodeEnum } from "../../common/constants"
import { AppError } from '../../common/error';

export const AuthErrors = (() => {
  const invalidCredentialsError = () =>
    new AppError('Invalid username or password', HttpStatusEnum.Unauthorized, ErrorCodeEnum.INVALID_CREDENTIALS);

  return { invalidCredentialsError }
})()
