export interface EncryptedData {
    encrypted: string;
    iv: string;
    tag: string;
}
export declare class EncryptionService {
    private readonly algorithm;
    private readonly keyBuffer;
    constructor(hexKey: string);
    encrypt(plaintext: string): EncryptedData;
    decrypt(data: EncryptedData): string;
}
