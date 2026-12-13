-- Move the existing hard-coded testimonials into the CMS as explicitly featured reviews.
-- The name/text guard makes this migration safe to reapply.
insert into public.reviews (
  reviewer_name,
  reviewer_area,
  service_label,
  initials,
  review_text,
  rating,
  is_active,
  is_featured,
  display_order
)
select seed.reviewer_name,
       seed.reviewer_area,
       seed.service_label,
       seed.initials,
       seed.review_text,
       5,
       true,
       true,
       seed.display_order
from (
  values
    ('Amit S.', 'Wadala East, Mumbai', 'Marriage Certificate', 'AS', 'Smooth and hassle-free process. Got our marriage certificate on time. Highly recommended!', 1),
    ('Priya M.', 'Matunga, Mumbai', 'Marriage Registration', 'PM', 'Very helpful and professional team. They guided us at every step and verified all documents beforehand.', 2),
    ('Rahul K.', 'Dadar, Mumbai', 'PAN Card Online', 'RK', 'Reliable service and clear process. A great experience with Janta Telecom from upload to slip PDF.', 3),
    ('Sneha D.', 'Sion, Mumbai', 'PAN Correction', 'SD', 'Uploaded my Aadhaar and signature online, got an instant Order ID, and received a WhatsApp alert when the slip was ready.', 4),
    ('Faizan & Ayesha M.', 'Kurla West, Mumbai', 'Nikah Nama QR', 'FA', 'Our computer-typed Nikah Nama came out neat with photos and QR verification. Everything was explained clearly.', 5),
    ('Imran K.', 'Chembur, Mumbai', 'New PAN Card', 'IK', 'Transparent charges and quick verification. Downloaded my acknowledgement PDF directly from my customer account.', 6),
    ('Kavita R.', 'Bhandup, Mumbai', 'Marriage Certificate (2010–2017)', 'KR', 'Everything at the Wadala office was organized properly. Saved us multiple trips to the registrar office.', 7),
    ('Suresh P.', 'Ghatkopar, Mumbai', 'Udyam & Gumasta Licence', 'SP', 'Applied for both Udyam registration and Mumbai Gumasta licence from home. Fast turnaround and genuine support.', 8),
    ('Neha V.', 'Parel, Mumbai', 'Voter ID Correction', 'NV', 'Name and address correction on my Voter ID was handled smoothly with live status tracking on their portal.', 9),
    ('Rizwan S.', 'Byculla, Mumbai', 'Gazette & Aadhaar PVC', 'RS', 'Helpful staff at Janta Telecom guided me through gazette name correction paperwork without any confusion.', 10),
    ('Pooja & Nikhil G.', 'Andheri East, Mumbai', 'Marriage Certificate', 'PN', 'Clear document checklist, fair fees, and punctual appointment support. Best documentation desk near Wadala.', 11),
    ('Sameer T.', 'Govandi, Mumbai', 'Police Clearance (PCC)', 'ST', 'Got complete help with passport & police clearance paperwork and appointment slot booking without any errors.', 12),
    ('Manisha B.', 'Mulund, Mumbai', 'Ration Card & e-Shram', 'MB', 'Very polite staff. Helped update family details on Ration Card and generated our e-Shram card in one day.', 13),
    ('Harshad K.', 'Sewri, Mumbai', 'FSSAI Food Licence', 'HK', 'Started my tiffin kitchen and got my FSSAI registration certificate smoothly with doorstep document pickup.', 14),
    ('Zoya & Tariq A.', 'Mazgaon, Mumbai', 'Marriage + Nikah Nama', 'ZT', 'Got both our trilingual Nikah Nama with QR verification and Maharashtra Marriage Certificate assistance together.', 15)
) as seed(reviewer_name, reviewer_area, service_label, initials, review_text, display_order)
where not exists (
  select 1
  from public.reviews existing
  where existing.reviewer_name = seed.reviewer_name
    and existing.review_text = seed.review_text
);
