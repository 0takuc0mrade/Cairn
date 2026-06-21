# Cairn demo checklist

1. Start the app with `pnpm dev`.
2. Confirm `VITE_CAIRN_PACKAGE_ID` is set for live Sui mode, or intentionally leave it empty for rehearsal mode.
3. Open a fresh browser profile with a Sui wallet extension installed.
4. Switch wallet to Sui Testnet and fund with Test SUI from https://faucet.sui.io/.
5. Connect wallet from the top-right button.
6. Create the policy marker.
7. Run `INV-001`; confirm Walrus evidence, payment intent, and auto-paid receipt appear in the trail.
8. Run `INV-002`; confirm auto-execution is blocked and approval is required.
9. Click approve and execute; confirm approval and receipt markers appear.
10. Open at least one Walrus blob link from the timeline.
