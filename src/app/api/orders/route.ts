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
import { isImageKitConfigured, uploadToImageKit } from "@/lib/imagekit";
import { mirrorApplication, type MirroredDocument } from "@/lib/supabase/mirror";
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

    if (!(aadhaarFile instanceof File) || aadhaarFile.size <= 0) {
      return NextResponse.json({ error: "Please upload the Aadhaar document." }, { status: 400 });
    }
    if (!(photoFile instanceof File) || photoFile.size <= 0) {
      return NextResponse.json({ error: "Please upload a passport-size photograph." }, { status: 400 });
    }
    if (!(signatureFile instanceof File) || signatureFile.size <= 0) {
      return NextResponse.json({ error: "Please upload your signature." }, { status: 400 });
    }
    if (serviceConfig.requiresExistingPan && (!(existingPanFile instanceof File) || existingPanFile.size <= 0)) {
      return NextResponse.json({ error: "Please upload the existing PAN document." }, { status: 400 });
    }

    const orderId = generateNextOrderId();

    const savedAadhaar = await saveUploadedFile({ orderId, kind: "aadhaar", file: aadhaarFile });
    const savedPhoto = await saveUploadedFile({ orderId, kind: "photo", file: photoFile });
    const savedSignature = await saveUploadedFile({ orderId, kind: "signature", file: signatureFile });

    let savedExistingPan: { relativePath: string; originalName: string } | null = null;
    if (existingPanFile instanceof File && existingPanFile.size > 0) {
      savedExistingPan = await saveUploadedFile({
        orderId,
        kind: "existingPan",
        file: existingPanFile,
      });
    }

    const remoteDocuments: MirroredDocument[] = [];
    const uploadDocument = async (key: string, label: string, file: File, localPath: string, originalName: string) => {
      const remote = isImageKitConfigured()
        ? await uploadToImageKit({ file, folder: `/janta-telecom/applications/${orderId}`, isPrivateFile: true })
        : null;
      remoteDocuments.push({
        key,
        label,
        fileName: originalName,
        localPath,
        fileId: remote?.fileId,
        url: remote?.url,
        mimeType: file.type || undefined,
        sizeBytes: file.size,
      });
    };
    await uploadDocument("aadhaarDoc", "Aadhaar Card", aadhaarFile, savedAadhaar.relativePath, savedAadhaar.originalName);
    await uploadDocument("photoDoc", "Passport Photo", photoFile, savedPhoto.relativePath, savedPhoto.originalName);
    await uploadDocument("signatureDoc", "Signature", signatureFile, savedSignature.relativePath, savedSignature.originalName);
    if (savedExistingPan && existingPanFile instanceof File) {
      await uploadDocument("existingPanDoc", "Existing PAN Card", existingPanFile, savedExistingPan.relativePath, savedExistingPan.originalName);
    }

    const session = await getCustomerSession();
    const customer = session
      ? {
          id: session.customerId,
          fullName: session.fullName,
          mobile: session.mobile,
          email,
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

    await mirrorApplication({
      orderId: order.orderId,
      serviceSlug: "pan-card",
      serviceTitle: "PAN Card",
      subServiceKey: order.serviceType,
      subServiceName: serviceConfig.title,
      branchId: order.branchId || "WADALA_WEST",
      applicantName: order.fullName,
      mobile: order.mobile,
      email: order.email,
      formData: {
        applicantCategory: order.applicantCategory,
        nameOnPan: order.nameOnPan,
        fatherName: order.fatherName,
        dob: order.dob,
        gender: order.gender,
        aadhaarNumber: order.aadhaarNumber,
        addressLine: order.addressLine,
        city: order.city,
        state: order.state,
        pincode: order.pincode,
        existingPanNumber: order.existingPanNumber,
        correctionDetails: order.correctionDetails,
      },
      feeAmount: order.feeAmount,
      paymentMethod: order.paymentMethod,
      paymentTxnId: order.paymentTxnId,
      status: order.status,
      paymentStatus: order.paymentStatus,
      customer: {
        legacyId: customer.id,
        fullName: customer.fullName,
        mobile: customer.mobile,
        email: customer.email,
      },
      documents: remoteDocuments,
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
