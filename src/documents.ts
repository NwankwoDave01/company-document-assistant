// Made by scripts/build-docs.mjs from the files in /docs. Do not edit by hand.
export type Document = { id: string; title: string; updated: string; sections: { heading: string; text: string }[] };

export const documents: Document[] = [
  {
    "id": "staff-handbook",
    "title": "Staff handbook",
    "updated": "1 March 2026",
    "sections": [
      {
        "heading": "Working hours",
        "text": "Office staff work from 8:00 to 17:00, Monday to Friday, with one hour for lunch. Warehouse staff work in two shifts: 6:00 to 14:00 and 14:00 to 22:00. Shift rotas are posted every Thursday for the week that follows."
      },
      {
        "heading": "Lateness",
        "text": "Tell your supervisor before your start time if you will be late. Three late arrivals in one month without notice lead to a written warning."
      },
      {
        "heading": "Working from home",
        "text": "Office staff may work from home up to two days a week once their manager agrees. Warehouse staff, drivers and front desk staff cannot work from home. Everyone comes to the office on Mondays."
      },
      {
        "heading": "Probation",
        "text": "New staff are on probation for three months. The manager holds a review in the final two weeks. Probation can be extended once, by up to three more months."
      },
      {
        "heading": "Pay day",
        "text": "Salaries are paid on the 25th of each month. If the 25th falls on a weekend or public holiday, salaries are paid on the last working day before it. Questions about payslips go to payroll@harbourline.example."
      },
      {
        "heading": "Overtime",
        "text": "Overtime must be approved in writing before it is worked. Approved overtime is paid at one and a half times the normal hourly rate on weekdays, and at double the rate on Sundays and public holidays. Managers are not paid overtime."
      },
      {
        "heading": "Pension and health cover",
        "text": "The company pays 10% of your monthly pay into your pension and you pay 8%. Health cover starts after probation. It covers you, your spouse and up to three children."
      },
      {
        "heading": "Training",
        "text": "Each member of staff has a training budget of ₦150,000 a year. Ask your manager first, then send the course details to the people team. If you leave within six months of a course, you repay half of its cost."
      },
      {
        "heading": "Dress code",
        "text": "Office staff dress smart casual. Warehouse staff and drivers wear the company vest and safety boots at all times on site. The company provides two vests and one pair of boots a year at no cost."
      },
      {
        "heading": "Resigning",
        "text": "During probation, either side gives one week of notice. After probation, staff give one month and managers give three months. Return your laptop, ID card and vests on or before your last day. Final pay is sent within 14 days of your last day."
      },
      {
        "heading": "Complaints",
        "text": "Speak to your manager first. If the complaint is about your manager, write to the head of people, Ngozi Bassey, at people@harbourline.example. You will get a reply within five working days. Nobody is punished for an honest complaint."
      }
    ]
  },
  {
    "id": "leave-policy",
    "title": "Leave policy",
    "updated": "15 January 2026",
    "sections": [
      {
        "heading": "Annual leave",
        "text": "Full-time staff get 21 working days of annual leave each year, on top of public holidays. After five years of service this rises to 25 days. New staff can take leave after they finish probation."
      },
      {
        "heading": "Asking for leave",
        "text": "Request leave in the staff portal at least two weeks before it starts. For more than ten days in a row, ask at least six weeks before. Your manager replies within three working days. Do not book travel until the leave is approved."
      },
      {
        "heading": "Carrying leave over",
        "text": "You can carry up to five unused days into the next year. Use them by 31 March or they are lost. Unused leave is only paid out when you leave the company."
      },
      {
        "heading": "Busy season",
        "text": "Warehouse staff and drivers cannot take annual leave from 1 December to 24 December. Exceptions need approval from the head of operations."
      },
      {
        "heading": "Sick leave",
        "text": "You get up to 12 days of paid sick leave a year. Call or message your manager before your start time on the first day. A doctor's note is needed for three or more days in a row."
      },
      {
        "heading": "Maternity leave",
        "text": "Mothers get 16 weeks of leave at full pay. Tell the people team at least eight weeks before the leave starts. For six months after returning, mothers may finish work one hour early each day to nurse."
      },
      {
        "heading": "Paternity leave",
        "text": "Fathers get 10 working days of leave at full pay. Take it within two months of the birth. The same leave applies when a child is adopted."
      },
      {
        "heading": "Compassionate leave",
        "text": "You get five paid days when a parent, spouse, child or sibling dies, and two paid days for other close relatives. Tell your manager by phone or message. The form can wait until you are back."
      },
      {
        "heading": "Study and exam leave",
        "text": "Staff who have finished one year get up to four paid days a year for exams. Send the exam timetable with your request."
      }
    ]
  },
  {
    "id": "travel-and-expenses",
    "title": "Travel and expenses policy",
    "updated": "1 February 2026",
    "sections": [
      {
        "heading": "Before you travel",
        "text": "Your manager approves every work trip in the staff portal before anything is booked. The admin team books flights and hotels. Trips outside Nigeria also need approval from the finance director."
      },
      {
        "heading": "Flights",
        "text": "Staff fly economy. Book at least seven days before you travel when you can. One checked bag is covered."
      },
      {
        "heading": "Hotels",
        "text": "The company pays for hotels up to ₦45,000 a night. Anything above the limit is paid by the member of staff unless the finance director agreed to it first."
      },
      {
        "heading": "Meals when travelling",
        "text": "The daily meal allowance on work trips is ₦12,000. It needs no receipts. Alcohol is never covered."
      },
      {
        "heading": "Using your own car",
        "text": "The company pays ₦180 for each kilometre when you use your own car for work. Travel between home and the office does not count. Log the trip in the staff portal on the same day."
      },
      {
        "heading": "Taxis",
        "text": "Taxi and ride app trips for work are covered with a receipt. Taxis between home and the office are covered only when you finish work after 21:00."
      },
      {
        "heading": "Claiming money back",
        "text": "Send expense claims with receipts within 30 days of spending the money. Claims are paid with the next salary. Any item above ₦5,000 needs a receipt. Late claims are refused."
      },
      {
        "heading": "Client gifts and meals",
        "text": "You may spend up to ₦20,000 for each person on a client meal. Gifts to clients above ₦25,000 need approval from the finance director. Never give cash as a gift."
      }
    ]
  },
  {
    "id": "expenses-update",
    "title": "Expenses update, October 2026",
    "updated": "1 October 2026",
    "sections": [
      {
        "heading": "New hotel limits",
        "text": "From 1 October 2026 the hotel limit is ₦60,000 a night, and ₦85,000 a night in Lagos and Abuja. This replaces the limit in the travel and expenses policy."
      },
      {
        "heading": "New meal allowance",
        "text": "From 1 October 2026 the daily meal allowance on work trips is ₦15,000. This replaces the earlier amount. It still needs no receipts."
      },
      {
        "heading": "What stays the same",
        "text": "Everything else in the travel and expenses policy stays the same, including the rate for using your own car and the 30 days for sending claims."
      }
    ]
  },
  {
    "id": "it-and-security",
    "title": "IT and security rules",
    "updated": "10 May 2026",
    "sections": [
      {
        "heading": "Passwords",
        "text": "Passwords have at least 14 characters and are different for every system. Use the company password manager. Never share a password, even with IT. IT will never ask for it."
      },
      {
        "heading": "Two-step sign-in",
        "text": "Two-step sign-in is required for email, the staff portal and the delivery system. Use the authenticator app. Text message codes are not allowed."
      },
      {
        "heading": "Lost or stolen devices",
        "text": "Report a lost or stolen laptop or phone to IT within one hour, at any time of day, on 0800 555 0142. IT locks the device from a distance. Honest reports are never punished."
      },
      {
        "heading": "Suspicious emails",
        "text": "Do not click links or open attachments you did not expect. Forward the email to phishing@harbourline.example and then delete it. If you already clicked, call IT at once."
      },
      {
        "heading": "Using your own phone",
        "text": "You may read work email on your own phone if it has a screen lock and the company security app. The company can remove work data from the phone when you leave. It cannot see your photos or messages."
      },
      {
        "heading": "Using AI tools",
        "text": "You may use the AI tools listed in the staff portal. Never paste customer names, addresses, phone numbers or prices into any other AI tool. Check facts before you send work made with AI to a customer."
      },
      {
        "heading": "Installing software",
        "text": "Only IT installs software on company laptops. Send requests to it@harbourline.example. Most requests are answered within two working days."
      },
      {
        "heading": "Laptop replacement",
        "text": "Laptops are replaced every four years. If you break one by accident, the company pays for the repair the first time. After that you may be asked to pay half."
      }
    ]
  },
  {
    "id": "driver-and-vehicle-rules",
    "title": "Driver and vehicle rules",
    "updated": "20 April 2026",
    "sections": [
      {
        "heading": "Before each trip",
        "text": "Check tyres, brakes, lights, mirrors and fuel before every trip, and tick the list in the driver app. Do not drive a vehicle that fails a check. Tell the fleet desk and take another one."
      },
      {
        "heading": "Driving hours",
        "text": "Drivers drive for no more than nine hours a day. Take a break of at least 45 minutes after four and a half hours of driving. No deliveries leave the depot after 19:00."
      },
      {
        "heading": "Speed limits",
        "text": "Vans keep to 100 kilometres an hour on expressways and 50 in towns. Trucks keep to 80 on expressways and 45 in towns. The tracker reports speeding to the fleet desk."
      },
      {
        "heading": "Fuel cards",
        "text": "Each vehicle has its own fuel card. Use it only for that vehicle. Keep the receipt and enter the mileage every time you fill up. Using the card for a private car is gross misconduct."
      },
      {
        "heading": "Accidents on the road",
        "text": "Stop, make sure people are safe, and call 112 if anyone is hurt. Then call the fleet desk on 0800 555 0177. Take photos of the vehicles and the road. Do not admit fault or agree to pay anyone. Fill in the accident form within 24 hours."
      },
      {
        "heading": "Traffic fines",
        "text": "Drivers pay fines for speeding, parking and phone use themselves. The company pays fines caused by a fault with the vehicle or its papers."
      },
      {
        "heading": "Passengers",
        "text": "Only staff on duty may ride in company vehicles. Family, friends and hitchhikers are never allowed."
      }
    ]
  },
  {
    "id": "customer-delivery-terms",
    "title": "Customer delivery terms",
    "updated": "1 June 2026",
    "sections": [
      {
        "heading": "Delivery times",
        "text": "Deliveries inside Lagos arrive the next working day when booked before 15:00. Deliveries to other state capitals take two to three working days. Everywhere else takes three to five working days."
      },
      {
        "heading": "Prices",
        "text": "Parcels up to 5 kg cost ₦3,500 inside Lagos and ₦6,500 to other states. Each extra kilogram costs ₦400 inside Lagos and ₦700 to other states. Same-day delivery inside Lagos costs ₦9,000 and must be booked before 11:00."
      },
      {
        "heading": "Items we do not carry",
        "text": "We do not carry cash, jewellery, live animals, weapons, fuel, or medicines that need a cold store. Fragile items are carried only when packed in a box with padding."
      },
      {
        "heading": "Missed deliveries",
        "text": "The driver calls the customer twice and waits 10 minutes. We try again the next working day at no cost. A third attempt costs ₦2,000. After that the parcel is kept at the depot for 14 days and then sent back."
      },
      {
        "heading": "Lost or damaged parcels",
        "text": "Customers report damage within 48 hours of delivery, with photos. Lost parcels are reported within 14 days of the booking. We pay the value of the goods up to ₦100,000, or up to the insured value if the customer bought extra cover."
      },
      {
        "heading": "Extra cover",
        "text": "Extra cover costs 2% of the declared value and must be bought when the parcel is booked. The highest value we cover is ₦5,000,000."
      },
      {
        "heading": "Cancelling a delivery",
        "text": "A booking can be cancelled for a full refund until the driver collects the parcel. After collection there is no refund. Refunds reach the customer within five working days."
      },
      {
        "heading": "Customer complaints",
        "text": "Reply to every complaint within one working day. The front desk may offer a credit of up to ₦10,000 without asking. Larger amounts need the customer care manager, Tunde Alabi."
      }
    ]
  },
  {
    "id": "health-and-safety",
    "title": "Health and safety",
    "updated": "5 February 2026",
    "sections": [
      {
        "heading": "Fire",
        "text": "Leave by the nearest exit, do not use the lift, and meet at the car park by the main gate. Fire wardens wear red caps and count everyone. The alarm is tested every Wednesday at 10:00."
      },
      {
        "heading": "Accidents at work",
        "text": "Report every accident to your supervisor on the same day, even when nobody is hurt. The supervisor writes it in the accident book within 24 hours. Serious injuries are reported at once to the safety officer, Ibrahim Sule."
      },
      {
        "heading": "First aid",
        "text": "First aid boxes are at the front desk, in the canteen and by loading bay 2. Trained first aiders have a green badge. There is always at least one on each shift."
      },
      {
        "heading": "Lifting",
        "text": "One person lifts no more than 25 kg. Use a trolley or ask for help above that. Pregnant staff do not lift anything above 5 kg."
      },
      {
        "heading": "Forklifts",
        "text": "Only staff with a valid forklift licence and a company permit drive a forklift. The permit is renewed every 12 months. Nobody rides as a passenger."
      },
      {
        "heading": "Visitors",
        "text": "Visitors sign in at the front desk, wear a visitor badge and stay with their host. Visitors in the warehouse wear a vest and closed shoes."
      },
      {
        "heading": "Smoking",
        "text": "Smoking and vaping are allowed only in the marked area behind the canteen. Smoking inside a building or near fuel is gross misconduct."
      }
    ]
  }
];
