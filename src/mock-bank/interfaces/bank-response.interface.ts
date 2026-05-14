export interface BankSuccessResponse {
  success: true;
  authCode: string;
}

export interface BankFailureResponse {
  success: false;
  errorCode: string;
  message: string;
}

export type BankResponse = BankSuccessResponse | BankFailureResponse;

export type BankErrorCode =
  | 'insufficient_funds'
  | 'invalid_card'
  | 'card_expired'
  | 'network_timeout'
  | 'rate_limit_exceeded';
