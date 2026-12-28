# NeoPGP feature coverage against OpenPGP Card 3.4.1

**First pass · 28 December 2026 · Source review**

The first two features to address are **single-use signing authorization** and **complete application metadata**. Both affect everyday OpenPGP clients. The largest missing workflow is **cardholder certificate storage and retrieval**, which needs three certificate slots, a way to select them, and a plan for long transfers.

The applet has code paths for the three primary key roles, RSA and ECC operations, PIN management, key import, key generation, private data objects, challenges and lifecycle commands. Several absent features are optional. This inventory makes no pass/fail judgment about conformance.

## Scope and evidence

The reference is Achim Pietig’s [OpenPGP Smart Card Application, version 3.4.1](OpenPGP-smart-card-application-3.4.1.pdf), dated 18 March 2020. References below use the sections and page numbers in that PDF. The review covers the [Java sources](../src/cc/walle/neopgp/), [workspace manifest](../javacard.workspace.json) and [test installer](../src/cc/walle/neopgp/QUnitFixture.java). It compares the local copy with the specification, including features beyond the [original README](../OLD_README.md#features).

The review traced command dispatch, data object (DO) readers and writers, advertised capabilities and the key and PIN implementations. **Present** means a handler or implementation exists. **Partial** means a related operation exists but a distinct mode or object is missing. **Absent** means the source rejects the request or lacks a corresponding path. **Platform-dependent** means a card operating system or runtime may provide the service before a command reaches the applet. The review did not run protocol tests or inspect a physical card.

Of the 18 commands and operations in §7.2, the [dispatcher](../src/cc/walle/neopgp/NeoPGPApplet.java#L458-L510) explicitly rejects four instructions — SELECT DATA, GET NEXT DATA, GET RESPONSE and MANAGE SECURITY ENVIRONMENT. The [security operation handler](../src/cc/walle/neopgp/NeoPGPApplet.java#L1299-L1315) also rejects PSO:ENCIPHER. GET RESPONSE may be handled below the applet. Several other commands support only some of the specified modes.

### Which configuration was reviewed?

| Context | Features available |
| --- | --- |
| Workbench project | [QUnitFixture.java, lines 12–21](../src/cc/walle/neopgp/QUnitFixture.java#L12-L21) supplies key mask `0009` and no extra configuration word. This enables RSA-2048 and NIST P-256. The fixture delegates installation to NeoPGP. |
| Direct installation without parameters | [NeoPGPApplet.java, lines 202–203 and 239–267](../src/cc/walle/neopgp/NeoPGPApplet.java#L202-L267) defaults to `0008`, P-256 only. Section 4.4.3.10, p. 35, identifies RSA-2048 or higher for signing, deciphering and internal authentication as mandatory. Verify the intended deployment profile in the next pass. |
| Full source capability | [NeoKeyStore.java, lines 45–66](../src/cc/walle/neopgp/NeoKeyStore.java#L45-L66) includes RSA-2048/3072/4096, NIST P-256/384/521, Brainpool P-256/384/512 and secp256k1. All six curves recommended on p. 36 have implementations. Actual availability depends on the mask and card. |

## Missing and partial application features

The order below reflects likely impact on a general OpenPGP client. It does not assign compliance severity. Line numbers refer to [NeoPGPApplet.java](../src/cc/walle/neopgp/NeoPGPApplet.java) unless a different file is named.

### 1. Signing authorization and password policy

| Feature | Source evidence | What a client cannot do |
| --- | --- | --- |
| **Single-use signing authorization** · Partial · §§4.3, 7.2.2, 7.2.10, pp. 17, 52, 63 | [584–594](../src/cc/walle/neopgp/NeoPGPApplet.java#L584-L594) fixes the first PW Status byte to `01`. [1300–1304](../src/cc/walle/neopgp/NeoPGPApplet.java#L1300-L1304) checks signing authorization but does not consume it. [NeoPIN.assertValidated](../src/cc/walle/neopgp/NeoPIN.java#L96-L103) only checks state. | Require a fresh PW1 verification with reference `81` for each signature. A terminal can explicitly clear verification, but the applet has no automatic one-signature mode. |
| **Writable PW Status Bytes** · Absent, optional · §§4.4.2, 4.4.3.7, pp. 28, 32–33 | [596–625](../src/cc/walle/neopgp/NeoPGPApplet.java#L596-L625) clears the changeable-status bit. [PUT DATA](../src/cc/walle/neopgp/NeoPGPApplet.java#L903-L1065) has no `C4` case. | Change the signing policy with the one-byte update or configure password lengths and formats with the four-byte update. A fixed single-use policy could be implemented independently of this optional setting. |
| **PIN block format 2** · Absent, optional · §§4.3.3, 7.2.2–4, pp. 20, 52–56 | [620–621](../src/cc/walle/neopgp/NeoPGPApplet.java#L620-L621) advertises no support. [NeoPIN.java](../src/cc/walle/neopgp/NeoPIN.java#L70-L145) handles password bytes without a format-2 parser. | Use the specification’s fixed-length numeric PIN blocks for verification, changes or resets. This matters for readers that rely on that particular PIN-pad format. |

### 2. Information returned when a client opens the card

**Partial — Application Related Data (`6E`).** Sections 4.4.1 and 4.4.3.1 (pp. 23–24, 30) describe the combined response. The [selection flow on p. 94](OpenPGP-smart-card-application-3.4.1.pdf#page=94) illustrates why a terminal requests it. [getApplicationRelatedData](../src/cc/walle/neopgp/NeoPGPApplet.java#L670-L730) builds discretionary template `73` through `C5` and then closes it. Three items listed in the specification are absent from that template.

| Missing from `6E → 73` | Existing individual read path | Information unavailable in the combined read |
| --- | --- | --- |
| `C6` | [834–838](../src/cc/walle/neopgp/NeoPGPApplet.java#L834-L838) | CA fingerprints |
| `CD` | [829–833](../src/cc/walle/neopgp/NeoPGPApplet.java#L829-L833) | Generation dates for the three key roles |
| `DE` | [872–874](../src/cc/walle/neopgp/NeoPGPApplet.java#L872-L874) and [659–668](../src/cc/walle/neopgp/NeoPGPApplet.java#L659-L668) | Key references and status, including whether a key was generated or imported |

A client that relies on the initial response misses this information. Separate read handlers already exist. Check their encoding in the compliance pass before reusing them. When expanding `6E`, also check its size against the short-response guidance on p. 30.

### 3. Cardholder certificates and occurrence selection

**Absent as a workflow.** Sections 4.4.1–2, 4.4.3.7, 7.2.5–8 and 9.7 (pp. 25, 27, 33, 57–61, 100) describe multiple objects sharing the same tag. The applet reports zero certificate capacity. Whether zero capacity is acceptable for a target profile is a separate compliance question.

| Operation | What is missing | Source evidence |
| --- | --- | --- |
| GET DATA / PUT DATA for `7F21` | Storage, reading, replacement and clearing of certificates for authentication, decryption and signing, in that occurrence order. Fingerprints do not provide certificate storage. | [614–615](../src/cc/walle/neopgp/NeoPGPApplet.java#L614-L615) and [GET/PUT dispatch](../src/cc/walle/neopgp/NeoPGPApplet.java#L771-L1065) |
| SELECT DATA (`A5`) | Selecting a specific occurrence and retaining the current occurrence for subsequent reads or writes. | [460–462](../src/cc/walle/neopgp/NeoPGPApplet.java#L460-L462) explicitly rejects the command. |
| GET NEXT DATA (`CC`) | Advancing through occurrences of `7F21` after reading the first certificate. | [466–468](../src/cc/walle/neopgp/NeoPGPApplet.java#L466-L468) explicitly rejects the command. |

Treat these as one deliverable. A useful acceptance scenario is to write three distinct test certificates, reselect the applet, read them sequentially, then replace only the second certificate. The [certificate flow on p. 100](OpenPGP-smart-card-application-3.4.1.pdf#page=100) provides the starting sequence.

### 4. Optional cryptographic and interaction features

| Feature | Missing scope and effect | Source evidence |
| --- | --- | --- |
| **AES data encryption and decryption** · §§4.4.2, 7.2.11–12, pp. 28, 68–70 | No AES key object `D5`, PSO:ENCIPHER (`2A 86 80`) or AES branch of PSO:DECIPHER (`2A 80 86`, indicator `02`). The existing decipher operation supports RSA and ECDH. | [605](../src/cc/walle/neopgp/NeoPGPApplet.java#L605), [1299–1315](../src/cc/walle/neopgp/NeoPGPApplet.java#L1299-L1315), [NeoRSAKey.java, 201–209](../src/cc/walle/neopgp/NeoRSAKey.java#L201-L209), [NeoECKey.java, 226–249](../src/cc/walle/neopgp/NeoECKey.java#L226-L249) |
| **OpenPGP secure messaging** · §§4.4.2, 4.4.3.7, 7.5, pp. 28–29, 32–33, 80–86 | No protected command or response handling, no provisioning of the individual secure-messaging keys `D1` and `D2` or combined object `F4`. This capability protects APDU exchanges and is independent of AES data encryption above. | [436–437](../src/cc/walle/neopgp/NeoPGPApplet.java#L436-L437) rejects secure-messaging CLA values. [596–609](../src/cc/walle/neopgp/NeoPGPApplet.java#L596-L609) reports no support. No corresponding PUT cases. |
| **MANAGE SECURITY ENVIRONMENT** · §§5, 7.2.18, pp. 43, 79 | No `22 41 A4` or `22 41 B8` assignment of key reference `02` or `03`. A client cannot temporarily use the decryption key for internal authentication or the authentication key for deciphering. Changing algorithm attributes is a different operation. | [504–506](../src/cc/walle/neopgp/NeoPGPApplet.java#L504-L506) and [623–624](../src/cc/walle/neopgp/NeoPGPApplet.java#L623-L624). [1305–1308](../src/cc/walle/neopgp/NeoPGPApplet.java#L1305-L1308) and [1335–1337](../src/cc/walle/neopgp/NeoPGPApplet.java#L1335-L1337) use fixed roles. |
| **User Interaction Flags and General Feature Management** · §§4.1.3.2, 4.4.1–2, 4.4.3.6, pp. 14, 23–25, 29, 31 | No `7F74` feature description, no `D6`, `D7` and `D8` flags for signing, deciphering and authentication, and no device-confirmation step. A button or keypad requires platform support. PIN verification alone does not establish physical confirmation. | [Object tags](../src/cc/walle/neopgp/NeoPGPApplet.java#L31-L67), [GET/PUT dispatch](../src/cc/walle/neopgp/NeoPGPApplet.java#L771-L1065) and [operation handlers](../src/cc/walle/neopgp/NeoPGPApplet.java#L1286-L1338) |

### 5. Key representation and selection options

The specification describes several representations. Support for a narrower advertised set is a coverage limit, and by itself does not establish a defect.

- **RSA import** (§§4.4.3.9, 4.4.3.12, pp. 34, 38). [NeoRSAKey.java](../src/cc/walle/neopgp/NeoRSAKey.java#L121-L180) requires the CRT components and modulus, corresponding to format `03`. There is no import path for standard formats `00` and `01` or CRT without the modulus (`02`).
- **EC import** (pp. 35, 39). [NeoECKey.java](../src/cc/walle/neopgp/NeoECKey.java#L146-L175) requires both private and public components. The private-only form is absent. The [attributes](../src/cc/walle/neopgp/NeoECKey.java#L90-L96) specify format `FF`.
- **Additional key references** (§§4.4.3.8, 4.4.3.12, 7.2.14, pp. 33–34, 38, 74). [Generation and public-key reads](../src/cc/walle/neopgp/NeoPGPApplet.java#L1220-L1243) accept two- and five-byte selectors but choose by the role tag. [Import](../src/cc/walle/neopgp/NeoPGPApplet.java#L1373-L1384) also selects by role. The source has no independent addressing of extra keys by explicit key reference. The three standard roles exist.

## Transport and card-platform dependencies

| Facility | Applet coverage | Decision for the target environment |
| --- | --- | --- |
| Command chaining (§7.7, p. 87) | [439–440](../src/cc/walle/neopgp/NeoPGPApplet.java#L439-L440) rejects chained commands. [Receiving successive blocks during import](../src/cc/walle/neopgp/NeoPGPApplet.java#L1350-L1363) handles a single APDU. | Optional. Decide whether clients restricted to short APDUs must transfer large keys or certificates. Extended-length support is a separate capability. |
| GET RESPONSE (`C0`) and long transfers (§§2, 7.2.6, 7.2.9, pp. 10, 58, 62) | [493–495](../src/cc/walle/neopgp/NeoPGPApplet.java#L493-L495) rejects an explicit GET RESPONSE. [GET DATA](../src/cc/walle/neopgp/NeoPGPApplet.java#L895-L901) sends a single reply. No applet-managed pending response or ENVELOPE handler was found. | Check which T=0 exchanges the runtime handles. Separately assess application-level continuation of long objects across responses. The applet source alone cannot establish end-to-end availability. |
| Card discovery (§§4.1, 6, 7.2.1, 7.2.6, pp. 12–14, 44–46, 51, 58) | [Historical bytes](../src/cc/walle/neopgp/NeoPGPApplet.java#L513-L553) indicate full AID selection and no directory-file discovery. The applet handles GET DATA `CA`, with no odd `CB` handler for EF.DIR or EF.ATR/INFO. | These files are optional and may belong to the card OS. Verify partial-AID selection with the runtime and target reader. [Applet selection](../src/cc/walle/neopgp/NeoPGPApplet.java#L430-L434) occurs after runtime routing. |

Logical channels beyond channel zero are outside the version 3.4.1 application model (§7.6, p. 86). The reserved attestation command `80 FB`, attestation objects `D9`–`DD` and `FC`, and reserved secure-messaging certificate `FB` are outside the baseline backlog (pp. 24–26, 29, 49). No vendor-specific implementation was identified.

## Existing functionality to carry into the compliance review

This index covers the remaining command families in §7.2. It records where behavior exists so the next pass can examine it without treating untested code as absent.

| Specification | Existing source paths |
| --- | --- |
| §§7.2.1–4 · Selection, VERIFY, CHANGE REFERENCE DATA, RESET RETRY COUNTER | [Selection](../src/cc/walle/neopgp/NeoPGPApplet.java#L425-L434), [password handlers](../src/cc/walle/neopgp/NeoPGPApplet.java#L1067-L1175), including VERIFY status/reset modes and recovery by administrator or resetting code. |
| §§4.3.2, 4.4, 7.2.6, 7.2.8 · Data objects | [Read and write dispatch](../src/cc/walle/neopgp/NeoPGPApplet.java#L771-L1065) covers cardholder fields, login, URL, private objects `0101`–`0104`, fingerprints, dates, resetting code, algorithm changes and KDF object `F9`. [Algorithm Information](../src/cc/walle/neopgp/NeoPGPApplet.java#L757-L769) and [signature counter template](../src/cc/walle/neopgp/NeoPGPApplet.java#L629-L641) have builders. The terminal performs password derivation (§4.3.2, p. 18). |
| §§7.2.8, 7.2.10–11, 7.2.13–14 · Asymmetric keys | [Generation and public-key readback](../src/cc/walle/neopgp/NeoPGPApplet.java#L1210-L1284), [signing, deciphering, internal authentication and import](../src/cc/walle/neopgp/NeoPGPApplet.java#L1286-L1385). Import uses PUT DATA `DB 3F FF` and [template parsing](../src/cc/walle/neopgp/NeoKey.java#L68-L93). |
| §§7.2.15–17, 7.8 · Challenge and lifecycle | [GET CHALLENGE](../src/cc/walle/neopgp/NeoPGPApplet.java#L1387-L1404), [TERMINATE DF and ACTIVATE FILE](../src/cc/walle/neopgp/NeoPGPApplet.java#L1177-L1208) and [reset](../src/cc/walle/neopgp/NeoPGPApplet.java#L400-L423). |

## Suggested next steps

1. **Start with signing authorization and application discovery.** Add a two-signature test after a single VERIFY, then compare the contents of `6E` with individual metadata reads. Keep reusable and single-use signing policies distinct.
2. **Choose a certificate and transport profile together.** Decide the per-certificate capacity and supported readers before allocating storage. Test sequential selection and large transfers together.
3. **Choose optional features against client needs.** Prioritize PIN block format 2 for PIN-pad readers, MSE for cross-role key use, and interaction flags for devices with a confirmation control. Assess AES data operations and secure messaging separately.
4. **Run the second pass against existing behavior.** Check encodings, field lengths, capability claims, access conditions, PIN retry and reset semantics, command status words, transaction behavior, and lifecycle transitions. Record test results separately for Workbench and physical cards. No conclusions on those items are drawn here.

---

### Specification notice

From [page 2 of the specification](OpenPGP-smart-card-application-3.4.1.pdf#page=2).

> © 2020 Achim Pietig, Detmold
>
> This document and translations of it may be copied and furnished to others, and derivative works that comment on or otherwise explain it or assist in its implementation may be prepared, copied, published and distributed, in whole or in part, without restriction of any kind, provided that the copyright notice and this paragraph are included on all such copies and derivative works. However, this document itself may not be modified in any way, such as by removing the copyright notice or references.
