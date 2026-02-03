#[allow(lint(self_transfer))]
module reputation::binance_p2p {
    use sui::table::{Self, Table};
    use reclaim::reclaim::{Self, ReclaimManager, Proof};

    // Error codes
    const EInvalidRate: u64 = 0;
    const ENullifierAlreadyUsed: u64 = 1;
    const EInvalidNullifierLength: u64 = 2;
    const EInvalidProofHashLength: u64 = 3;

    /// Privacy-preserving attestation (NO Binance identity stored)
    /// The nullifier is a keccak256 hash of (userNo + walletAddress)
    /// This ensures reputation is verified but identity is protected
    public struct ReputationAttestation has key, store {
        id: UID,
        nullifier: vector<u8>,       // keccak256(userNo + wallet) - 32 bytes
        completion_rate: u8,          // 0-100 percentage
        positive_rate: u8,            // 0-100 percentage
        monthly_orders: u32,
        merchant_verified: bool,
        merchant_tier: vector<u8>,    // "MASS_MERCHANT", "PRO_MERCHANT", or empty
        user_grade: u8,               // 1-5+
        account_active: bool,
        proof_hash: vector<u8>,       // Hash of Reclaim proofs for verification
        timestamp: u64                // Epoch timestamp in milliseconds
    }

    /// Shared registry to prevent double-minting with same (userNo, wallet) pair
    public struct NullifierRegistry has key {
        id: UID,
        used_nullifiers: Table<vector<u8>, bool>
    }

    /// Initialize the registry on package publish
    /// This creates a shared object that all users interact with
    fun init(ctx: &mut TxContext) {
        transfer::share_object(NullifierRegistry {
            id: object::new(ctx),
            used_nullifiers: table::new(ctx)
        });
    }

    /// Mint a new reputation attestation
    ///
    /// # Arguments
    /// * `registry` - The shared NullifierRegistry to check/update
    /// * `nullifier` - keccak256 hash of (userNo:walletAddress) - must be 32 bytes
    /// * `completion_rate` - Order completion rate (0-100)
    /// * `positive_rate` - Positive feedback rate (0-100)
    /// * `monthly_orders` - Number of orders in the last month
    /// * `merchant_verified` - Whether the user is a verified merchant
    /// * `merchant_tier` - Merchant tier (MASS_MERCHANT, PRO_MERCHANT, or empty)
    /// * `user_grade` - User grade level (1-5+)
    /// * `account_active` - Whether the account is currently active
    /// * `proof_hash` - Hash of the Reclaim proofs for external verification
    public fun mint_attestation(
        manager: &ReclaimManager,
        proof: &Proof,
        registry: &mut NullifierRegistry,
        nullifier: vector<u8>,
        completion_rate: u8,
        positive_rate: u8,
        monthly_orders: u32,
        merchant_verified: bool,
        merchant_tier: vector<u8>,
        user_grade: u8,
        account_active: bool,
        proof_hash: vector<u8>,
        ctx: &mut TxContext
    ) {
        // Verify the Reclaim proof on-chain (aborts if invalid)
        let _witnesses = reclaim::verify_proof(manager, proof, ctx);

        // Validate nullifier is exactly 32 bytes (keccak256 output)
        assert!(vector::length(&nullifier) == 32, EInvalidNullifierLength);
        assert!(vector::length(&proof_hash) == 32, EInvalidProofHashLength);

        // Validate rates are valid percentages
        assert!(completion_rate <= 100, EInvalidRate);
        assert!(positive_rate <= 100, EInvalidRate);

        // Check nullifier hasn't been used (prevents double-mint)
        assert!(!table::contains(&registry.used_nullifiers, nullifier), ENullifierAlreadyUsed);

        // Mark nullifier as used FIRST (prevents reentrancy-style bugs)
        table::add(&mut registry.used_nullifiers, nullifier, true);

        // Create the attestation object
        let attestation = ReputationAttestation {
            id: object::new(ctx),
            nullifier,
            completion_rate,
            positive_rate,
            monthly_orders,
            merchant_verified,
            merchant_tier,
            user_grade,
            account_active,
            proof_hash,
            timestamp: tx_context::epoch_timestamp_ms(ctx)
        };

        // Transfer ownership to the transaction sender
        transfer::public_transfer(attestation, tx_context::sender(ctx));
    }

    /// Dev-only mint that skips Reclaim proof verification.
    /// Forces merchant_tier to "DEV_TEST" so dev attestations are clearly marked.
    public fun mint_dev_attestation(
        registry: &mut NullifierRegistry,
        nullifier: vector<u8>,
        completion_rate: u8,
        positive_rate: u8,
        monthly_orders: u32,
        merchant_verified: bool,
        user_grade: u8,
        account_active: bool,
        proof_hash: vector<u8>,
        ctx: &mut TxContext
    ) {
        assert!(vector::length(&nullifier) == 32, EInvalidNullifierLength);
        assert!(vector::length(&proof_hash) == 32, EInvalidProofHashLength);
        assert!(completion_rate <= 100, EInvalidRate);
        assert!(positive_rate <= 100, EInvalidRate);
        assert!(!table::contains(&registry.used_nullifiers, nullifier), ENullifierAlreadyUsed);

        table::add(&mut registry.used_nullifiers, nullifier, true);

        let attestation = ReputationAttestation {
            id: object::new(ctx),
            nullifier,
            completion_rate,
            positive_rate,
            monthly_orders,
            merchant_verified,
            merchant_tier: b"DEV_TEST",
            user_grade,
            account_active,
            proof_hash,
            timestamp: tx_context::epoch_timestamp_ms(ctx)
        };

        transfer::public_transfer(attestation, tx_context::sender(ctx));
    }

    /// Check if a nullifier has already been used
    ///
    /// # Arguments
    /// * `registry` - The NullifierRegistry to check
    /// * `nullifier` - The nullifier to check
    ///
    /// # Returns
    /// * `bool` - true if nullifier is already used, false otherwise
    public fun is_nullifier_used(registry: &NullifierRegistry, nullifier: vector<u8>): bool {
        table::contains(&registry.used_nullifiers, nullifier)
    }

    // === Test-only functions ===

    #[test_only]
    public fun init_for_testing(ctx: &mut TxContext) {
        init(ctx);
    }

    /// Test-only mint that skips Reclaim proof verification.
    /// The real mint_attestation requires a verified Reclaim Proof object.
    #[test_only]
    public fun mint_attestation_for_testing(
        registry: &mut NullifierRegistry,
        nullifier: vector<u8>,
        completion_rate: u8,
        positive_rate: u8,
        monthly_orders: u32,
        merchant_verified: bool,
        merchant_tier: vector<u8>,
        user_grade: u8,
        account_active: bool,
        proof_hash: vector<u8>,
        ctx: &mut TxContext
    ) {
        assert!(vector::length(&nullifier) == 32, EInvalidNullifierLength);
        assert!(vector::length(&proof_hash) == 32, EInvalidProofHashLength);
        assert!(completion_rate <= 100, EInvalidRate);
        assert!(positive_rate <= 100, EInvalidRate);
        assert!(!table::contains(&registry.used_nullifiers, nullifier), ENullifierAlreadyUsed);

        table::add(&mut registry.used_nullifiers, nullifier, true);

        let attestation = ReputationAttestation {
            id: object::new(ctx),
            nullifier,
            completion_rate,
            positive_rate,
            monthly_orders,
            merchant_verified,
            merchant_tier,
            user_grade,
            account_active,
            proof_hash,
            timestamp: tx_context::epoch_timestamp_ms(ctx)
        };

        transfer::public_transfer(attestation, tx_context::sender(ctx));
    }
}
