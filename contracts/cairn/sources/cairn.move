module cairn::cairn;

use std::string::String;
use std::vector;
use sui::coin::{Self, Coin};
use sui::event;
use sui::object::{Self, ID, UID};
use sui::sui::SUI;
use sui::transfer;
use sui::tx_context::{Self, TxContext};

const E_SUPPLIER_LENGTH_MISMATCH: u64 = 1;
const E_POLICY_INACTIVE: u64 = 2;
const E_NOT_ALLOWED: u64 = 3;
const E_APPROVAL_NOT_REQUIRED: u64 = 4;
const E_UNAUTHORIZED_APPROVER: u64 = 5;
const E_NOT_APPROVED: u64 = 6;
const E_AMOUNT_MISMATCH: u64 = 7;
const E_POLICY_MISMATCH: u64 = 8;
const E_UNAUTHORIZED_AGENT: u64 = 9;

const STATUS_ALLOWED: u8 = 1;
const STATUS_APPROVAL_REQUIRED: u8 = 2;
const STATUS_BLOCKED: u8 = 3;
const STATUS_APPROVED: u8 = 4;
const STATUS_EXECUTED: u8 = 5;

public struct Supplier has copy, drop, store {
    name: String,
    payee: address,
}

public struct Policy has key, store {
    id: UID,
    owner: address,
    agent: address,
    approver: address,
    max_auto_pay_mist: u64,
    approved_suppliers: vector<Supplier>,
    active: bool,
}

public struct PaymentIntent has key, store {
    id: UID,
    policy_id: ID,
    invoice_id: String,
    supplier_name: String,
    payee: address,
    amount_mist: u64,
    status: u8,
    evidence_blob_id: String,
    evidence_digest: String,
    created_by: address,
}

public struct Approval has key, store {
    id: UID,
    intent_id: ID,
    approver: address,
    evidence_blob_id: String,
    evidence_digest: String,
}

public struct ExecutionReceipt has key, store {
    id: UID,
    intent_id: ID,
    recipient: address,
    amount_mist: u64,
    evidence_blob_id: String,
    evidence_digest: String,
}

public struct BlockedAction has key, store {
    id: UID,
    intent_id: ID,
    reason_code: u8,
    evidence_blob_id: String,
    evidence_digest: String,
}

public struct AuditMarker has key, store {
    id: UID,
    related_id: ID,
    marker_kind: u8,
    evidence_blob_id: String,
    evidence_digest: String,
}

public struct PolicyCreated has copy, drop {
    policy_id: ID,
    owner: address,
    agent: address,
    approver: address,
    max_auto_pay_mist: u64,
}

public struct IntentRecorded has copy, drop {
    intent_id: ID,
    policy_id: ID,
    amount_mist: u64,
    status: u8,
}

public struct ApprovalRecorded has copy, drop {
    approval_id: ID,
    intent_id: ID,
    approver: address,
}

public struct PaymentExecuted has copy, drop {
    receipt_id: ID,
    intent_id: ID,
    recipient: address,
    amount_mist: u64,
}

public struct ActionBlocked has copy, drop {
    blocked_id: ID,
    intent_id: ID,
    reason_code: u8,
}

public entry fun create_policy(
    max_auto_pay_mist: u64,
    supplier_names: vector<String>,
    supplier_payees: vector<address>,
    approver: address,
    agent: address,
    ctx: &mut TxContext,
) {
    assert!(vector::length(&supplier_names) == vector::length(&supplier_payees), E_SUPPLIER_LENGTH_MISMATCH);

    let approved_suppliers = build_suppliers(supplier_names, supplier_payees);
    let owner = tx_context::sender(ctx);
    let policy = Policy {
        id: object::new(ctx),
        owner,
        agent,
        approver,
        max_auto_pay_mist,
        approved_suppliers,
        active: true,
    };

    event::emit(PolicyCreated {
        policy_id: object::uid_to_inner(&policy.id),
        owner,
        agent,
        approver,
        max_auto_pay_mist,
    });

    transfer::public_transfer(policy, owner);
}

public entry fun submit_intent(
    policy: &Policy,
    invoice_id: String,
    supplier_name: String,
    payee: address,
    amount_mist: u64,
    evidence_blob_id: String,
    evidence_digest: String,
    ctx: &mut TxContext,
) {
    assert!(policy.active, E_POLICY_INACTIVE);
    assert_agent_or_owner(policy, ctx);

    let status = classify(policy, &supplier_name, payee, amount_mist);
    let sender = tx_context::sender(ctx);
    let intent = PaymentIntent {
        id: object::new(ctx),
        policy_id: object::uid_to_inner(&policy.id),
        invoice_id,
        supplier_name,
        payee,
        amount_mist,
        status,
        evidence_blob_id,
        evidence_digest,
        created_by: sender,
    };

    event::emit(IntentRecorded {
        intent_id: object::uid_to_inner(&intent.id),
        policy_id: intent.policy_id,
        amount_mist,
        status,
    });

    transfer::public_transfer(intent, sender);
}

public entry fun auto_execute_if_allowed(
    policy: &Policy,
    intent: &mut PaymentIntent,
    payment: Coin<SUI>,
    evidence_blob_id: String,
    evidence_digest: String,
    ctx: &mut TxContext,
) {
    assert_policy_matches(policy, intent);
    assert_agent_or_owner(policy, ctx);
    assert!(intent.status == STATUS_ALLOWED, E_NOT_ALLOWED);
    assert!(coin::value(&payment) == intent.amount_mist, E_AMOUNT_MISMATCH);

    let recipient = intent.payee;
    transfer::public_transfer(payment, recipient);
    intent.status = STATUS_EXECUTED;

    create_receipt(object::uid_to_inner(&intent.id), recipient, intent.amount_mist, evidence_blob_id, evidence_digest, ctx);
}

public entry fun approve_intent(
    policy: &Policy,
    intent: &mut PaymentIntent,
    evidence_blob_id: String,
    evidence_digest: String,
    ctx: &mut TxContext,
) {
    assert_policy_matches(policy, intent);
    assert!(intent.status == STATUS_APPROVAL_REQUIRED, E_APPROVAL_NOT_REQUIRED);

    let sender = tx_context::sender(ctx);
    assert!(sender == policy.owner || sender == policy.approver, E_UNAUTHORIZED_APPROVER);
    intent.status = STATUS_APPROVED;

    let approval = Approval {
        id: object::new(ctx),
        intent_id: object::uid_to_inner(&intent.id),
        approver: sender,
        evidence_blob_id,
        evidence_digest,
    };

    event::emit(ApprovalRecorded {
        approval_id: object::uid_to_inner(&approval.id),
        intent_id: approval.intent_id,
        approver: sender,
    });

    transfer::public_transfer(approval, sender);
}

public entry fun execute_approved(
    policy: &Policy,
    intent: &mut PaymentIntent,
    payment: Coin<SUI>,
    evidence_blob_id: String,
    evidence_digest: String,
    ctx: &mut TxContext,
) {
    assert_policy_matches(policy, intent);
    assert_agent_or_owner(policy, ctx);
    assert!(intent.status == STATUS_APPROVED, E_NOT_APPROVED);
    assert!(coin::value(&payment) == intent.amount_mist, E_AMOUNT_MISMATCH);

    let recipient = intent.payee;
    transfer::public_transfer(payment, recipient);
    intent.status = STATUS_EXECUTED;

    create_receipt(object::uid_to_inner(&intent.id), recipient, intent.amount_mist, evidence_blob_id, evidence_digest, ctx);
}

public entry fun block_intent(
    policy: &Policy,
    intent: &PaymentIntent,
    reason_code: u8,
    evidence_blob_id: String,
    evidence_digest: String,
    ctx: &mut TxContext,
) {
    assert_policy_matches(policy, intent);
    assert_agent_or_owner(policy, ctx);
    assert!(intent.status == STATUS_BLOCKED || intent.status == STATUS_APPROVAL_REQUIRED, E_NOT_ALLOWED);

    let blocked = BlockedAction {
        id: object::new(ctx),
        intent_id: object::uid_to_inner(&intent.id),
        reason_code,
        evidence_blob_id,
        evidence_digest,
    };

    event::emit(ActionBlocked {
        blocked_id: object::uid_to_inner(&blocked.id),
        intent_id: blocked.intent_id,
        reason_code,
    });

    transfer::public_transfer(blocked, tx_context::sender(ctx));
}

public entry fun deactivate_policy(policy: &mut Policy, ctx: &TxContext) {
    assert!(tx_context::sender(ctx) == policy.owner, E_UNAUTHORIZED_APPROVER);
    policy.active = false;
}

fun create_receipt(
    intent_id: ID,
    recipient: address,
    amount_mist: u64,
    evidence_blob_id: String,
    evidence_digest: String,
    ctx: &mut TxContext,
) {
    let receipt = ExecutionReceipt {
        id: object::new(ctx),
        intent_id,
        recipient,
        amount_mist,
        evidence_blob_id,
        evidence_digest,
    };

    event::emit(PaymentExecuted {
        receipt_id: object::uid_to_inner(&receipt.id),
        intent_id,
        recipient,
        amount_mist,
    });

    transfer::public_transfer(receipt, tx_context::sender(ctx));
}

fun build_suppliers(mut names: vector<String>, mut payees: vector<address>): vector<Supplier> {
    let mut suppliers = vector::empty<Supplier>();

    while (!vector::is_empty(&names)) {
        let name = vector::pop_back(&mut names);
        let payee = vector::pop_back(&mut payees);
        vector::push_back(&mut suppliers, Supplier { name, payee });
    };

    suppliers
}

fun classify(policy: &Policy, supplier_name: &String, payee: address, amount_mist: u64): u8 {
    classify_suppliers(&policy.approved_suppliers, policy.max_auto_pay_mist, supplier_name, payee, amount_mist)
}

fun classify_suppliers(
    approved_suppliers: &vector<Supplier>,
    max_auto_pay_mist: u64,
    supplier_name: &String,
    payee: address,
    amount_mist: u64,
): u8 {
    if (!is_approved_supplier(approved_suppliers, supplier_name, payee)) {
        STATUS_BLOCKED
    } else if (amount_mist <= max_auto_pay_mist) {
        STATUS_ALLOWED
    } else {
        STATUS_APPROVAL_REQUIRED
    }
}

fun is_approved_supplier(
    approved_suppliers: &vector<Supplier>,
    supplier_name: &String,
    payee: address,
): bool {
    let mut index = 0;
    let length = vector::length(approved_suppliers);

    while (index < length) {
        let supplier = vector::borrow(approved_suppliers, index);
        if (&supplier.name == supplier_name && supplier.payee == payee) {
            return true
        };
        index = index + 1;
    };

    false
}

fun assert_policy_matches(policy: &Policy, intent: &PaymentIntent) {
    assert!(object::uid_to_inner(&policy.id) == intent.policy_id, E_POLICY_MISMATCH);
}

fun assert_agent_or_owner(policy: &Policy, ctx: &TxContext) {
    let sender = tx_context::sender(ctx);
    assert!(is_policy_actor(policy.owner, policy.agent, sender), E_UNAUTHORIZED_AGENT);
}

fun is_policy_actor(owner: address, agent: address, actor: address): bool {
    actor == owner || actor == agent
}

#[test_only]
public(package) fun status_allowed(): u8 { STATUS_ALLOWED }

#[test_only]
public(package) fun status_approval_required(): u8 { STATUS_APPROVAL_REQUIRED }

#[test_only]
public(package) fun status_blocked(): u8 { STATUS_BLOCKED }

#[test_only]
public(package) fun is_policy_actor_for_test(owner: address, agent: address, actor: address): bool {
    is_policy_actor(owner, agent, actor)
}

#[test_only]
public(package) fun classify_for_test(
    max_auto_pay_mist: u64,
    approved_name: String,
    approved_payee: address,
    supplier_name: String,
    payee: address,
    amount_mist: u64,
    _ctx: &mut TxContext,
): u8 {
    let approved_suppliers = vector[Supplier { name: approved_name, payee: approved_payee }];
    classify_suppliers(&approved_suppliers, max_auto_pay_mist, &supplier_name, payee, amount_mist)
}
