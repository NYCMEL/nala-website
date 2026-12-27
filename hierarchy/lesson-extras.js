const nalaLessonExtras = Object.freeze({
    0: ["Keep a field notebook", "As you watch the course, write down unfamiliar part names and sketch where the parts sit. A simple sketch with labels is often easier to use later than a page of copied notes."],
    2: ["Grades and fit answer different questions", "A hardware grade describes performance under a particular standard. Compatibility depends on the door, frame and hardware. When comparing products, record the standard and the grade together so the comparison has a clear basis."],
    10: ["One profile, several configurations", "A Euro-profile cylinder has a recognizable outline, but products with that outline come in different lengths and configurations. You may see a key on both sides or a key outside and a thumbturn inside. Those differences matter when identifying a replacement."],
    17: ["The door and frame are a pair", "A fresh installation is also a chance to observe the door before hardware is added. Sketch how it sits in the frame and note its swing. That gives you a baseline for later conversations about fit and alignment."],
    21: ["Treat the case as a reference library", "A well-organized kit saves time because you can tell which family and compartment a part belongs to at a glance. Keep packaging and charts with the kit, and use a separate tray for loose parts while you work."],
    25: ["Plan for future changes", "An access plan becomes easier to maintain when it leaves room for future rooms, tenants and staffing changes. A fictional office floor plan is a good low-pressure way to practice documenting who needs access to which spaces."],
    26: ["Keep a record people can read", "An access plan can outlast the person who drew it. Use consistent room and role names, give the document a revision date, and keep a record of who approved each change. Store real access records securely."],
    30: ["Why good lighting helps", "A task light and a clean work surface help you see fine detail on small metal parts. Light from the side makes shallow marks easier to notice. A labeled practice sample also makes it easier to keep track of what you are observing."],
    31: ["A service note helps both sides", "A clear job record can capture who requested the visit, what authority was checked, the agreed scope and the condition in which the hardware was left. Collect only the personal information needed for the job and keep it secure."],
    32: ["Set expectations for replacement", "If replacement is the agreed outcome, it helps to record the door?s finish, the customer?s preferred hardware and any keying requirements. Those details make the replacement conversation clearer and make the handover easier."],
    33: ["Appearance can be misleading", "Two knobs can look almost identical while serving different purposes. A passage knob, a privacy knob and a keyed knob may share the same exterior style. Product markings and the customer?s knowledge of the door can help establish what you are looking at."],
    34: ["Know who can authorize the visit", "A storage tenant, facility manager and property owner can have different roles. Confirm the facility?s access policy and the person who can authorize the work before agreeing to a job. Record the unit identifier through the facility?s normal process."],
    35: ["Security and fire protection are separate questions", "When a customer describes a safe, ask what they want it to protect against. Resistance to unauthorized access and protection from heat are separate needs. Product documentation can help clarify which claims apply to the specific unit."],
    36: ["A roadside call starts with the situation", "A vehicle location, traffic conditions and who is present can matter as much as the vehicle description. Record those basics during intake. If a person or animal is in immediate danger, contact emergency services."],
    37: ["Ask what is actually inaccessible", "The trunk and the passenger compartment may have different access options. Ask the owner what still works and check the owner?s manual for the specific model and year. That information helps decide whether to refer the job."],
    39: ["Product names and numbers matter", "Tools in the same product line can look alike. Keep an inventory of the full model numbers and the manufacturer?s compatibility references. That makes it easier to identify the right documentation without relying on appearance."],
    40: ["Document the vehicle before looking up service information", "Model year and market are useful when finding official documentation. Record the vehicle details and verified authorization with the job. Keep security-related information out of general notes and customer-facing photos."],
    41: ["Market and model year may change the answer", "Vehicle names sometimes span several generations and regional versions. Keep notes on the exact vehicle and the source you consulted so another technician can understand which information applied."],
    42: ["What the word wafer describes", "In a wafer lock, a wafer is a thin, movable internal part. The term describes the shape of the part, while product references establish which design is in use. Similar-looking keys can belong to different systems."],
    43: ["Separate a physical key from its electronic permission", "A vehicle key can have both a physical blade and an electronic credential. Those functions are useful to discuss separately during intake. Confirm what the owner still has and which supported service options apply to the specific vehicle."],
    44: ["Describe the area you actually serve", "A service business can define where it travels instead of listing a storefront customers cannot visit. Start with areas you can reliably cover and keep the published hours and contact details consistent."],
});
const nalaLessonExtraDetails = Object.freeze({
    0: {
        background: "Before standardized product catalogs, patent models were one way inventors documented mechanisms. Linus Yale Jr.'s 1861 lock patent includes drawings alongside the written description. Comparing the two is a useful exercise in describing parts and their jobs.",
        issues: "It is easy to recognize a part in the video and forget its name at the bench. When that happens, note the lesson and timestamp, then describe the part in your own words. Keep product-specific notes labeled with the model so they stay useful later.",
        sources: [["Linus Yale Jr. lock patent, 1861", "https://patents.google.com/patent/US31278A/en"]],
    },
    2: {
        background: "Residential BHMA ratings can report security, durability and finish separately. Knowing which rating and product category a supplier is referring to helps you compare the actual test claims.",
        issues: "A quote that says only “Grade 1” leaves out useful information. Record the manufacturer, model, product category and standard before comparing it with another quote. If a door rubs or a bolt binds, check the fit separately from the grade.",
        sources: [["Schlage guide to BHMA residential grades", "https://www.schlage.com/en/home/products/functions-grades.html"]],
    },
    10: {
        background: "Euro-profile cylinders are sold in configurations that include keyed and thumbturn versions. Yale describes the internal and external lengths separately, so a cylinder can have different lengths on the two sides of the fixing point.",
        issues: "A total length alone can hide which side is longer. Keep the inside and outside measurements separate when comparing options. Use the instructions for the actual door and hardware when choosing the configuration.",
        sources: [["Yale Euro-cylinder sizing guide", "https://www.yalehome.com/ae/en/support/product-support/cylinders/what-size-euro-cylinder-do-i-need-"]],
    },
    17: {
        background: "The backset is the distance from the door edge to the center of the main bore. Door thickness, bore layout and frame preparation are separate fit checks. Schlage lists them separately in its door-preparation guidance.",
        issues: "If the hardware lines up while the door is open but rubs when it closes, note whether the interference is at the door, frame or strike. If components sit crooked before the door moves, revisit the selected product's template and dimensions before changing anything.",
        sources: [["Schlage door-preparation checklist", "https://www.schlage.com/en/blog/product_updates/install-door-hardware-with-ease-with-this-door-prep-checklist.html"]],
    },
    21: {
        background: "A rekey kit belongs to a cylinder family. Lock makers sell maintenance kits and accessories for different keyways and cores. Keep the kit identification with its chart, especially when several kits use similar cases.",
        issues: "Two parts can look alike under bench lighting. Keep loose or unidentified parts out of labeled compartments until you can verify them. When a kit runs low, order by the manufacturer's kit or part reference.",
        sources: [["Schlage conventional cylinder families", "https://commercial.schlage.com/en/products/key-systems/conventional-cylinders.html"]],
    },
    25: {
        background: "In a simple master-key system, individual keys can serve separate cylinders while a master key serves a defined group. The access plan is the list of spaces and roles that says who needs each level of access.",
        issues: "An expansion becomes harder when doors have inconsistent names or nobody knows which version of the plan is current. Use a dated floor plan and a role-by-space table. Review requests for broader access with the facility contact who approves them.",
        sources: [["Allegion guide to key control", "https://commercial.schlage.com/content/dam/allegion-us-2/web-files/allegion/information-documents/Understanding_Key_Control_009584.pdf"]],
    },
    26: {
        background: "Key control continues after a system is put into service. Key-management records help track key histories and changes as a facility grows. A handover record helps the next person understand which access assignments are current.",
        issues: "Room names, staff roles and key holders change at different times. If a name and room number conflict, resolve the mismatch with the facility contact before updating the record. Keep key-holder details in a restricted register.",
        sources: [["Schlage overview of key-management records", "https://commercial.schlage.com/en/products/key-systems/sitemaster-200-management-software.html"]],
    },
    30: {
        background: "Metal reflects a bright point of light differently as you change the viewing angle. Examine a plain practice sample under light from several angles to distinguish a surface feature from glare.",
        issues: "Fingerprints, burrs and existing scratches can look similar at first glance. Label the sample, keep the work surface clean, and compare observations against a known practice piece. Record uncertain observations as uncertain.",
    },
    31: {
        background: "A job record has two purposes: it documents the agreed service and gives the customer a clear handover. The U.S. Small Business Administration recommends securing sensitive data and limiting access. Collect only the personal information needed for the job.",
        issues: "A caller, occupant and person authorized to approve work can be different people. If the authorization is unclear, pause and resolve it through the owner or site contact. Keep sensitive documents out of general job photos and shared notes.",
        sources: [["SBA small-business data protection guidance", "https://cdn.www.sba.gov/counseling/manage-your-business/"]],
    },
    32: {
        background: "Replacement hardware has to fit the existing door and frame. Backset, door thickness, finish and whether the existing parts can be retained each affect the replacement discussion.",
        issues: "A similar-looking replacement may have a different latch or strike. Record the hardware and door condition, verify compatibility against the replacement maker's instructions, and include any agreed finish changes in the handover.",
        sources: [["Schlage door-preparation checklist", "https://www.schlage.com/en/blog/product_updates/install-door-hardware-with-ease-with-this-door-prep-checklist.html"]],
    },
    33: {
        background: "A passage knob is intended for a door that does not need a lock. A privacy knob is typically used in rooms such as bathrooms, while a keyed entry knob serves a different access need. These functions can be offered in the same style.",
        issues: "Finish and knob shape alone are poor clues to function. Ask what the hardware normally does, note the room's use and check the product identification. Treat smoke, fire, medical or other urgent conditions as emergencies.",
        sources: [["Schlage guide to knob functions", "https://www.schlage.com/en/home/products/knobs.html"]],
    },
    34: {
        background: "Storage access often has separate layers: entry to the facility and entry to the individual unit. The facility's customer instructions tell you which site contact or access process applies.",
        issues: "A unit number may be easy to misread, especially when the request comes by phone. Verify the unit and authorization with the facility before any work. If site access is disputed or restricted, the facility operator can resolve that question.",
        sources: [["Public Storage customer access guide", "https://www.publicstorage.com/WelcomeHRH"]],
    },
    35: {
        background: "UL's fire testing takes account of conditions inside the container during exposure to heat. Some evaluations also include an impact test. This illustrates why a fire claim should be read alongside the exact product label and test description.",
        issues: "Owners may use “fireproof” or “security safe” as general descriptions. Ask what is being protected and identify the model from its documentation. An unreadable label or damaged container is a reason to ask the manufacturer or a safe specialist to confirm the classification.",
        sources: [["UL Solutions overview of safe fire tests", "https://www.ul.com/news/turning-heat-sneak-peek-uls-fire-testing-safes"], ["SentrySafe X055 owner manual and model page", "https://www.sentrysafe.com/support/product-manuals/X055"]],
    },
    36: {
        background: "Roadside calls can shift from ordinary service to an emergency because of traffic or conditions inside the vehicle. The American Academy of Pediatrics advises calling 911 immediately if you see a child alone in a locked car.",
        issues: "Ask for a safe location description and whether anyone is inside. If the vehicle is in a live lane or anyone is in immediate danger, contact emergency services and follow their directions.",
        sources: [["American Academy of Pediatrics hot-car safety guidance", "https://www.healthychildren.org/English/safety-prevention/on-the-go/Pages/Prevent-Child-Deaths-in-Hot-Cars.aspx"]],
    },
    37: {
        background: "Toyota owner manuals can list different trunk functions depending on whether a vehicle has a smart-key system. Compare the owner's description with the manual for that model, year and equipment.",
        issues: "An owner may describe an unresponsive trunk release as a general lockout even when the doors still work. Keep those symptoms separate. If documented owner controls are unavailable or the latch seems damaged, refer the owner to an appropriate service provider.",
        sources: [["Toyota owner manual example for trunk features", "https://www.toyota.com/content/dam/toyotaowners/digital-owners-manual-v2/en/om02688u/chapter/ch03se020402.html"]],
    },
    39: {
        background: "The tool manufacturer and model designation are the best starting points when discussing compatibility. A shop inventory can link each tool to its supplier's documentation and to any training samples used with it.",
        issues: "Tools with similar packaging may be assigned to different hardware. Check the identification against your inventory and document any damaged or unreadable markings. Keep questionable equipment separate until its identity is confirmed.",
    },
    40: {
        background: "NHTSA's VIN decoder can confirm basic vehicle information. Toyota's regional documentation can then help identify the correct manual for the vehicle and its equipment. Use identifying information only for an authorized job.",
        issues: "Registration year, model year and the year a vehicle was purchased can differ. If the customer's description conflicts with the vehicle documentation, resolve the discrepancy before using a vehicle-specific reference.",
        sources: [["NHTSA VIN decoder", "https://vpic.nhtsa.dot.gov/decoder/"], ["Toyota owner manuals", "https://www.toyota.com/owners/warranty-owners-manuals"]],
    },
    41: {
        background: "Honda publishes model- and year-specific owner information. For example, its 2022 Insight door-lock guide identifies controls for that vehicle. The name on the badge alone may cover several generations or markets.",
        issues: "Imported vehicles and similarly named models can lead to the wrong publication. Record the relevant market and the manual you used. If there is still a mismatch, verify the vehicle through the owner's documentation or an authorized service source.",
        sources: [["Honda 2022 Insight door-lock guide", "https://owners.honda.com/utility/download?path=%2Fstatic%2Fpdfs%2F2022%2FInsight%2F2022_Insight_Door_Locks.pdf"]],
    },
    42: {
        background: "A wafer is a flat moving element inside some mechanical locks. A useful comparison is a pin tumbler, whose moving elements are rod-shaped pins. Both terms describe parts inside a cylinder, regardless of what the exterior trim looks like.",
        issues: "A worn blade, an incompatible key and a hardware problem can all be described as a key that feels rough. Record whether the symptom affects one known authorized key or several, and avoid assigning an internal cause from appearance alone.",
    },
    43: {
        background: "Nissan's manuals describe vehicle messages associated with the Intelligent Key. A physical blade, the remote buttons and the credential recognized by the vehicle serve different functions. Keep those functions separate when recording a complaint.",
        issues: "A customer may say the key does not work when only one function is affected. Ask which owner controls respond, record the exact vehicle message and refer to the correct owner manual. If the owner's documented options are exhausted, use authorized service.",
        sources: [["Nissan Altima owner manual example for Intelligent Key messages", "https://www.nissanusa.com/content/dam/Nissan/us/manuals-and-guides/altima/2022/2022-nissan-altima-owner-manual.pdf#page=118"]],
    },
    44: {
        background: "Google distinguishes a service-area business that travels to customers from a storefront that receives them. That distinction helps an on-the-road locksmith describe the business without inviting walk-ins at a nonpublic address.",
        issues: "Overlapping listings, old phone numbers and hours that differ by channel can confuse callers. Check the public contact details periodically and distinguish the hours someone can reach you from the hours jobs can actually be scheduled.",
        sources: [["Google Business Profile guidance for service businesses", "https://support.google.com/business/answer/10514743"]],
    },
});
