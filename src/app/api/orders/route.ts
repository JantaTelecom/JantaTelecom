import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { PAN_SERVICES } from "@/lib/constants";
import {
  createOrderDocToken,
  getCustomerSession,
  setCustomerSession,
} from "@/lib/auth";
import {
  createOrGetCustomer,
  createPanOrder,
  generateNextOrderId,
  getOrderEvents,
  listOrdersByCustomerId,
  listWhatsAppLogs,
} from "@/lib/db";
import { saveUploadedFile } from "@/lib/storage";
import type {
  ApplicantCategory,
  CorrectionDetails,
  CorrectionField,
  PanServiceType,
} from "@/lib/types";

export async function GET() {
  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = listOrdersByCustomerId(session.customerId);
  const enriched = orders.map((order) => ({
    order,
    events: getOrderEvents(order.orderId),
    whatsappLogs: listWhatsAppLogs(order.orderId),
  }));

  return NextResponse.json({ orders: enriched });
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const serviceType = String(formData.get("serviceType") || "") as PanServiceType;
    if (!PAN_SERVICES[serviceType]) {
      return NextResponse.json(
        { error: "Please select a valid PAN service type." },
        { status: 400 }
      );
    }

    const serviceConfig = PAN_SERVICES[serviceType];
    const applicantCategory = String(
      formData.get("applicantCategory") || "INDIVIDUAL"
    ) as ApplicantCategory;
    const fullName = String(formData.get("fullName") || "").trim();
    const nameOnPan = String(formData.get("nameOnPan") || fullName).trim().toUpperCase();
    const fatherName = String(formData.get("fatherName") || "").trim();
    const motherNameRaw = String(formData.get("motherName") || "").trim();
    const dob = String(formData.get("dob") || "").trim();
    const gender = String(formData.get("gender") || "MALE") as
      | "MALE"
      | "FEMALE"
      | "TRANSGENDER";
    const aadhaarNumber = String(formData.get("aadhaarNumber") || "").replace(/\D/g, "");
    const mobile = String(formData.get("mobile") || "").replace(/\D/g, "");
    const email = String(formData.get("email") || "").trim();
    const addressLine = String(formData.get("addressLine") || "").trim();
    const city = String(formData.get("city") || "").trim();
    const state = String(formData.get("state") || "").trim();
    const pincode = String(formData.get("pincode") || "").replace(/\D/g, "");
    const accountPassword = String(formData.get("accountPassword") || "password123");

    const existingPanRaw = String(formData.get("existingPanNumber") || "")
      .trim()
      .toUpperCase();
    const correctionFieldsRaw = String(formData.get("correctionFields") || "[]");
    const correctedName = String(formData.get("correctedName") || "").trim();
    const correctedFatherName = String(formData.get("correctedFatherName") || "").trim();
    const correctedDob = String(formData.get("correctedDob") || "").trim();
    const correctedGender = String(formData.get("correctedGender") || "").trim();
    const correctionReason = String(formData.get("correctionReason") || "").trim();

    const paymentMethod = String(formData.get("paymentMethod") || "UPI").trim();
    const paymentTxnId =
      String(formData.get("paymentTxnId") || "").trim() ||
      `PAY-JT-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    if (
      !fullName ||
      !fatherName ||
      !dob ||
      aadhaarNumber.length !== 12 ||
      mobile.length !== 10 ||
      !email ||
      !addressLine ||
      !city ||
      !state ||
      pincode.length !== 6
    ) {
      return NextResponse.json(
        {
          error:
            "Please complete all mandatory personal details (12-digit Aadhaar, 10-digit mobile, 6-digit PIN code).",
        },
        { status: 400 }
      );
    }

    if (serviceConfig.requiresExistingPan) {
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(existingPanRaw)) {
        return NextResponse.json(
          { error: "Please enter a valid 10-character Existing PAN Number (e.g., ABCDE1234F)." },
          { status: 400 }
        );
      }
    }

    let correctionDetails: CorrectionDetails | null = null;
    if (serviceType === "PAN_CORRECTION") {
      let requestedFields: CorrectionField[] = [];
      try {
        requestedFields = JSON.parse(correctionFieldsRaw) as CorrectionField[];
      } catch {
        requestedFields = [];
      }
      if (requestedFields.length === 0) {
        return NextResponse.json(
          { error: "Please select at least one field to correct for PAN Correction." },
          { status: 400 }
        );
      }
      correctionDetails = {
        requestedFields,
        correctedName: correctedName || undefined,
        correctedFatherName: correctedFatherName || undefined,
        correctedDob: correctedDob || undefined,
        correctedGender: correctedGender || undefined,
        correctionReason: correctionReason || undefined,
      };
    }

    const aadhaarFile = formData.get("aadhaarDoc");
    const photoFile = formData.get("photoDoc");
    const signatureFile = formData.get("signatureDoc");
    const existingPanFile = formData.get("existingPanDoc");

    const orderId = generateNextOrderId();

    const savedAadhaar =
      aadhaarFile instanceof File && aadhaarFile.size > 0
        ? await saveUploadedFile({
            orderId,
            kind: "aadhaar",
            file: aadhaarFile,
          })
        : { relativePath: "", originalName: "Shared on WhatsApp" };
    const savedPhoto =
      photoFile instanceof File && photoFile.size > 0
        ? await saveUploadedFile({
            orderId,
            kind: "photo",
            file: photoFile,
          })
        : { relativePath: "", originalName: "Shared on WhatsApp" };
    const savedSignature =
      signatureFile instanceof File && signatureFile.size > 0
        ? await saveUploadedFile({
            orderId,
            kind: "signature",
            file: signatureFile,
          })
        : { relativePath: "", originalName: "Shared on WhatsApp" };

    let savedExistingPan: { relativePath: string; originalName: string } | null = null;
    if (existingPanFile instanceof File && existingPanFile.size > 0) {
      savedExistingPan = await saveUploadedFile({
        orderId,
        kind: "existingPan",
        file: existingPanFile,
      });
    }

    const session = await getCustomerSession();
    const customer = session
      ? {
          id: session.customerId,
          fullName: session.fullName,
          mobile: session.mobile,
        }
      : createOrGetCustomer({
          fullName,
          mobile,
          email,
          password: accountPassword.length >= 6 ? accountPassword : "password123",
        });

    if (!session) {
      await setCustomerSession({
        customerId: customer.id,
        mobile: customer.mobile,
        fullName: customer.fullName,
      });
    }

    const order = createPanOrder({
      orderId,
      customerId: customer.id,
      serviceType,
      applicantCategory,
      fullName,
      nameOnPan,
      fatherName,
      motherName: motherNameRaw || null,
      dob,
      gender,
      aadhaarNumber,
      mobile,
      email,
      addressLine,
      city,
      state,
      pincode,
      existingPanNumber: existingPanRaw || null,
      correctionDetails,
      feeAmount: serviceConfig.fee,
      paymentMethod,
      paymentTxnId,
      aadhaarDocPath: savedAadhaar.relativePath,
      aadhaarDocName: savedAadhaar.originalName,
      photoDocPath: savedPhoto.relativePath,
      photoDocName: savedPhoto.originalName,
      signatureDocPath: savedSignature.relativePath,
      signatureDocName: savedSignature.originalName,
      existingPanDocPath: savedExistingPan?.relativePath || null,
      existingPanDocName: savedExistingPan?.originalName || null,
    });

    const docToken = createOrderDocToken(order.orderId);
    return NextResponse.json({ order, docToken }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit PAN application." },
      { status: 500 }
    );
  }
}
