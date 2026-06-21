#[test_only]
module cairn::cairn_tests;

use std::string;
use sui::tx_context;
use cairn::cairn;

const MIST_PER_SUI: u64 = 1000000000;
const OWNER: address = @0xA11CE;
const AGENT: address = @0xA9E;
const STRANGER: address = @0xB0B;
const ACME: address = @0xACE;
const OTHER: address = @0xBAD;

#[test]
fun auto_pay_under_limit() {
    let mut ctx = tx_context::dummy();
    let status = cairn::classify_for_test(
        500 * MIST_PER_SUI,
        string::utf8(b"Acme Supplies"),
        ACME,
        string::utf8(b"Acme Supplies"),
        ACME,
        420 * MIST_PER_SUI,
        &mut ctx,
    );

    assert!(status == cairn::status_allowed(), 0);
}

#[test]
fun approval_required_above_limit() {
    let mut ctx = tx_context::dummy();
    let status = cairn::classify_for_test(
        500 * MIST_PER_SUI,
        string::utf8(b"Acme Supplies"),
        ACME,
        string::utf8(b"Acme Supplies"),
        ACME,
        1200 * MIST_PER_SUI,
        &mut ctx,
    );

    assert!(status == cairn::status_approval_required(), 0);
}

#[test]
fun unapproved_supplier_blocked() {
    let mut ctx = tx_context::dummy();
    let status = cairn::classify_for_test(
        500 * MIST_PER_SUI,
        string::utf8(b"Acme Supplies"),
        ACME,
        string::utf8(b"Unknown Vendor"),
        OTHER,
        100 * MIST_PER_SUI,
        &mut ctx,
    );

    assert!(status == cairn::status_blocked(), 0);
}

#[test]
fun wrong_payee_blocked_even_with_matching_name() {
    let mut ctx = tx_context::dummy();
    let status = cairn::classify_for_test(
        500 * MIST_PER_SUI,
        string::utf8(b"Acme Supplies"),
        ACME,
        string::utf8(b"Acme Supplies"),
        OTHER,
        100 * MIST_PER_SUI,
        &mut ctx,
    );

    assert!(status == cairn::status_blocked(), 0);
}

#[test]
fun owner_and_agent_are_policy_actors() {
    assert!(cairn::is_policy_actor_for_test(OWNER, AGENT, OWNER), 0);
    assert!(cairn::is_policy_actor_for_test(OWNER, AGENT, AGENT), 1);
}

#[test]
fun stranger_is_not_policy_actor() {
    assert!(!cairn::is_policy_actor_for_test(OWNER, AGENT, STRANGER), 0);
}
