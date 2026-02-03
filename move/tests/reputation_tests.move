#[test_only]
module reputation::binance_p2p_tests {
    use sui::test_scenario::{Self as ts, Scenario};
    use sui::test_utils::assert_eq;
    use reputation::binance_p2p::{Self, NullifierRegistry, ReputationAttestation};

    const ADMIN: address = @0xAD;
    const USER1: address = @0x1;
    const USER2: address = @0x2;

    // Helper to create a valid 32-byte nullifier
    fun create_test_nullifier(seed: u8): vector<u8> {
        let mut nullifier = vector::empty<u8>();
        let mut i = 0;
        while (i < 32) {
            vector::push_back(&mut nullifier, seed);
            i = i + 1;
        };
        nullifier
    }

    // Helper to create a test proof hash
    fun create_test_proof_hash(): vector<u8> {
        create_test_nullifier(0xAB)
    }

    // Helper to create merchant tier bytes
    fun create_merchant_tier(): vector<u8> {
        b"MASS_MERCHANT"
    }

    fun setup_test(): Scenario {
        let mut scenario = ts::begin(ADMIN);
        {
            binance_p2p::init_for_testing(ts::ctx(&mut scenario));
        };
        scenario
    }

    #[test]
    fun test_mint_attestation_success() {
        let mut scenario = setup_test();

        // Advance to USER1
        ts::next_tx(&mut scenario, USER1);
        {
            let mut registry = ts::take_shared<NullifierRegistry>(&scenario);
            let nullifier = create_test_nullifier(0x01);

            binance_p2p::mint_attestation_for_testing(
                &mut registry,
                nullifier,
                95,                        // completion_rate
                99,                        // positive_rate
                150,                       // monthly_orders
                true,                      // merchant_verified
                create_merchant_tier(),    // merchant_tier
                4,                         // user_grade
                true,                      // account_active
                create_test_proof_hash(),  // proof_hash
                ts::ctx(&mut scenario)
            );

            ts::return_shared(registry);
        };

        // Verify attestation was created and transferred to USER1
        ts::next_tx(&mut scenario, USER1);
        {
            let attestation = ts::take_from_sender<ReputationAttestation>(&scenario);
            // Attestation exists and belongs to USER1
            ts::return_to_sender(&scenario, attestation);
        };

        ts::end(scenario);
    }

    #[test]
    fun test_nullifier_check() {
        let mut scenario = setup_test();

        ts::next_tx(&mut scenario, USER1);
        {
            let mut registry = ts::take_shared<NullifierRegistry>(&scenario);
            let nullifier = create_test_nullifier(0x02);

            // Before minting, nullifier should not be used
            assert_eq(binance_p2p::is_nullifier_used(&registry, nullifier), false);

            binance_p2p::mint_attestation_for_testing(
                &mut registry,
                nullifier,
                90,
                98,
                100,
                true,
                create_merchant_tier(),
                3,
                true,
                create_test_proof_hash(),
                ts::ctx(&mut scenario)
            );

            // After minting, nullifier should be used
            assert_eq(binance_p2p::is_nullifier_used(&registry, nullifier), true);

            ts::return_shared(registry);
        };

        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = binance_p2p::ENullifierAlreadyUsed)]
    fun test_double_mint_fails() {
        let mut scenario = setup_test();

        // First mint by USER1
        ts::next_tx(&mut scenario, USER1);
        {
            let mut registry = ts::take_shared<NullifierRegistry>(&scenario);
            let nullifier = create_test_nullifier(0x03);

            binance_p2p::mint_attestation_for_testing(
                &mut registry,
                nullifier,
                95,
                99,
                150,
                true,
                create_merchant_tier(),
                4,
                true,
                create_test_proof_hash(),
                ts::ctx(&mut scenario)
            );

            ts::return_shared(registry);
        };

        // Second mint with same nullifier by USER2 should fail
        ts::next_tx(&mut scenario, USER2);
        {
            let mut registry = ts::take_shared<NullifierRegistry>(&scenario);
            let nullifier = create_test_nullifier(0x03); // Same nullifier!

            binance_p2p::mint_attestation_for_testing(
                &mut registry,
                nullifier,
                95,
                99,
                150,
                true,
                create_merchant_tier(),
                4,
                true,
                create_test_proof_hash(),
                ts::ctx(&mut scenario)
            );

            ts::return_shared(registry);
        };

        ts::end(scenario);
    }

    #[test]
    fun test_different_nullifiers_both_succeed() {
        let mut scenario = setup_test();

        // USER1 mints with nullifier 1
        ts::next_tx(&mut scenario, USER1);
        {
            let mut registry = ts::take_shared<NullifierRegistry>(&scenario);

            binance_p2p::mint_attestation_for_testing(
                &mut registry,
                create_test_nullifier(0x04),
                95,
                99,
                150,
                true,
                create_merchant_tier(),
                4,
                true,
                create_test_proof_hash(),
                ts::ctx(&mut scenario)
            );

            ts::return_shared(registry);
        };

        // USER2 mints with nullifier 2 (different)
        ts::next_tx(&mut scenario, USER2);
        {
            let mut registry = ts::take_shared<NullifierRegistry>(&scenario);

            binance_p2p::mint_attestation_for_testing(
                &mut registry,
                create_test_nullifier(0x05), // Different nullifier
                88,
                97,
                80,
                false,
                vector::empty(),
                2,
                true,
                create_test_proof_hash(),
                ts::ctx(&mut scenario)
            );

            ts::return_shared(registry);
        };

        // Verify both users have attestations
        ts::next_tx(&mut scenario, USER1);
        {
            let attestation = ts::take_from_sender<ReputationAttestation>(&scenario);
            ts::return_to_sender(&scenario, attestation);
        };

        ts::next_tx(&mut scenario, USER2);
        {
            let attestation = ts::take_from_sender<ReputationAttestation>(&scenario);
            ts::return_to_sender(&scenario, attestation);
        };

        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = binance_p2p::EInvalidNullifierLength)]
    fun test_invalid_nullifier_length_fails() {
        let mut scenario = setup_test();

        ts::next_tx(&mut scenario, USER1);
        {
            let mut registry = ts::take_shared<NullifierRegistry>(&scenario);

            // Invalid nullifier (only 16 bytes instead of 32)
            let mut short_nullifier = vector::empty<u8>();
            let mut i = 0;
            while (i < 16) {
                vector::push_back(&mut short_nullifier, 0xAA);
                i = i + 1;
            };

            binance_p2p::mint_attestation_for_testing(
                &mut registry,
                short_nullifier,
                95,
                99,
                150,
                true,
                create_merchant_tier(),
                4,
                true,
                create_test_proof_hash(),
                ts::ctx(&mut scenario)
            );

            ts::return_shared(registry);
        };

        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = binance_p2p::EInvalidRate)]
    fun test_invalid_completion_rate_fails() {
        let mut scenario = setup_test();

        ts::next_tx(&mut scenario, USER1);
        {
            let mut registry = ts::take_shared<NullifierRegistry>(&scenario);

            binance_p2p::mint_attestation_for_testing(
                &mut registry,
                create_test_nullifier(0x06),
                150, // Invalid: > 100
                99,
                150,
                true,
                create_merchant_tier(),
                4,
                true,
                create_test_proof_hash(),
                ts::ctx(&mut scenario)
            );

            ts::return_shared(registry);
        };

        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = binance_p2p::EInvalidRate)]
    fun test_invalid_positive_rate_fails() {
        let mut scenario = setup_test();

        ts::next_tx(&mut scenario, USER1);
        {
            let mut registry = ts::take_shared<NullifierRegistry>(&scenario);

            binance_p2p::mint_attestation_for_testing(
                &mut registry,
                create_test_nullifier(0x07),
                95,
                200, // Invalid: > 100
                150,
                true,
                create_merchant_tier(),
                4,
                true,
                create_test_proof_hash(),
                ts::ctx(&mut scenario)
            );

            ts::return_shared(registry);
        };

        ts::end(scenario);
    }

    #[test]
    fun test_edge_case_zero_values() {
        let mut scenario = setup_test();

        ts::next_tx(&mut scenario, USER1);
        {
            let mut registry = ts::take_shared<NullifierRegistry>(&scenario);

            // All minimum values should work
            binance_p2p::mint_attestation_for_testing(
                &mut registry,
                create_test_nullifier(0x08),
                0,                         // Min completion rate
                0,                         // Min positive rate
                0,                         // Min orders
                false,                     // Not verified
                vector::empty(),           // Empty tier
                0,                         // Min grade
                false,                     // Not active
                create_test_proof_hash(),  // Valid 32-byte proof hash
                ts::ctx(&mut scenario)
            );

            ts::return_shared(registry);
        };

        ts::next_tx(&mut scenario, USER1);
        {
            let attestation = ts::take_from_sender<ReputationAttestation>(&scenario);
            ts::return_to_sender(&scenario, attestation);
        };

        ts::end(scenario);
    }

    #[test]
    fun test_edge_case_max_values() {
        let mut scenario = setup_test();

        ts::next_tx(&mut scenario, USER1);
        {
            let mut registry = ts::take_shared<NullifierRegistry>(&scenario);

            // Max valid values should work
            binance_p2p::mint_attestation_for_testing(
                &mut registry,
                create_test_nullifier(0x09),
                100,                       // Max completion rate
                100,                       // Max positive rate
                4294967295,                // Max u32
                true,
                create_merchant_tier(),
                255,                       // Max u8
                true,
                create_test_proof_hash(),
                ts::ctx(&mut scenario)
            );

            ts::return_shared(registry);
        };

        ts::end(scenario);
    }
}
