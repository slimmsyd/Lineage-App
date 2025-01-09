import TestWeave from 'testweave-sdk';
import Arweave from 'arweave';

// Initialize Arweave instance for browser
const arweave = Arweave.init({
    host: 'arweave.net',  // Use main network for browser
    port: 443,
    protocol: 'https',
    timeout: 20000,
    logging: false,
});

// Initialize TestWeave with specific config for browser
export const initTestWeave = async () => {
    try {
        const testWeave = await TestWeave.init(arweave, {
            simulateCapabilities: true,  // Enable simulation mode
            confirmationTimeout: 5000,
            logging: true
        });
        await testWeave.drop();  // Get test tokens
        return testWeave;
    } catch (error) {
        console.error('TestWeave initialization failed:', error);
        throw error;
    }
};

// Master wallet interface
export interface MasterWalletConfig {
    address: string;
    balance: string;
    lastChecked: Date;
}

// Master wallet state management
class MasterWalletManager {
    private static instance: MasterWalletManager;
    private walletState: MasterWalletConfig | null = null;
    private testWeave: any = null;

    private constructor() {}

    static getInstance(): MasterWalletManager {
        if (!MasterWalletManager.instance) {
            MasterWalletManager.instance = new MasterWalletManager();
        }
        return MasterWalletManager.instance;
    }

    async initializeWallet(): Promise<void> {
        try {
            // Initialize TestWeave if not already initialized
            if (!this.testWeave) {
                this.testWeave = await initTestWeave();
            }

            // Get a test wallet
            const wallet = await this.testWeave.generateWallet();
            const address = await arweave.wallets.jwkToAddress(wallet);
            const balance = await this.testWeave.getCurrentBalance(address);

            this.walletState = {
                address,
                balance: arweave.ar.winstonToAr(balance),
                lastChecked: new Date()
            };
        } catch (error) {
            console.error('Failed to initialize test wallet:', error);
            throw error;
        }
    }

    async getWalletState(): Promise<MasterWalletConfig> {
        if (!this.walletState) {
            await this.initializeWallet();
        }
        return this.walletState!;
    }

    async getTestWeave() {
        if (!this.testWeave) {
            this.testWeave = await initTestWeave();
        }
        return this.testWeave;
    }

    async checkBalance(): Promise<string> {
        const state = await this.getWalletState();
        return state.balance;
    }
}

export const masterWallet = MasterWalletManager.getInstance();
export { arweave }; 