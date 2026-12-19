export const atlas = [];
function group(kind, text) {
  for (const line of text.trim().split("\n")) {
    let [name, region, location, form, role, fact] = line.split("|");
    atlas.push({
      kind,
      name,
      region: region || name,
      lines: [location, form, role, fact],
    });
  }
}
group(
  "Organs",
  `
Brain||Inside the skull|Two hemispheres connect with deeper structures|Coordinates thought, sensation and movement|The brainstem regulates breathing
Eyes||In the bony orbits|A clear lens focuses light onto the retina|Photoreceptors translate light into signals|The optic nerve carries information to the brain
Nose||Above the mouth|Curved shelves enlarge the nasal surface|Warms and moistens incoming air|Smell receptors sit high in the nasal cavity
Mouth||At the start of the digestive tract|Teeth and tongue work with saliva|Forms food into a swallowable bolus|Salivary amylase begins starch digestion
Tongue|Mouth|On the floor of the mouth|Interlacing skeletal muscles change its shape|Positions food and helps speech|Taste buds detect dissolved substances
Salivary glands|Mouth|Around the jaw and under the tongue|Three major pairs drain through ducts|Supply fluid and enzymes to the mouth|Saliva also helps protect teeth
Esophagus||Behind the windpipe|A muscular tube runs through the diaphragm|Propels swallowed food toward the stomach|Coordinated contractions are called peristalsis
Airway||Between the throat and lungs|Cartilage helps hold the trachea open|Carries air to the branching bronchi|Tiny cilia move trapped particles toward the throat
Lungs||On either side of the heart|Bronchi branch into smaller airways and air sacs|Exchange oxygen and carbon dioxide with blood|The left lung has two lobes
Heart||Between the lungs behind the sternum|Four chambers are separated by walls and valves|Pumps blood through the lungs and body|Its own muscle needs coronary blood flow
Liver||Under the right ribs|Lobules surround networks of small vessels|Processes nutrients and produces bile|It stores glucose as glycogen
Stomach||High in the left abdomen|A muscular sac has a folded inner lining|Churns food with acid and digestive enzymes|Protective mucus shields the stomach wall
Gallbladder|Liver|Beneath the liver|A small sac connects to the bile ducts|Stores and concentrates bile|Fat in a meal stimulates bile release
Pancreas|Stomach|Behind the stomach|Has enzyme-producing tissue and hormone-producing islets|Delivers digestive enzymes to the duodenum|Insulin helps regulate blood glucose
Spleen|Stomach|Beneath the left ribs beside the stomach|Contains red pulp and white pulp|Filters blood and supports immunity|It removes worn-out red cells
Small intestine||Between the stomach and colon|Folds and villi provide a large surface|Absorbs most nutrients|Its three sections are the duodenum, jejunum and ileum
Large intestine||Around the small intestine|The colon has several bends and pouch-like segments|Absorbs water and forms stool|Its microbes ferment some dietary fiber
Appendix|Large intestine|At the beginning of the large intestine|A narrow blind-ended pouch contains immune tissue|Participates in local immune responses|Inflammation here is called appendicitis
Rectum||In the pelvis after the sigmoid colon|Stretch-sensitive walls surround a hollow space|Stores stool before a bowel movement|Stretch helps trigger the urge to go
Kidneys||Behind the abdominal cavity|Each contains many filtering units called nephrons|Balance water and salts while making urine|They also release signals for red cell production
Ureters||Between each kidney and the bladder|Paired tubes have smooth muscle walls|Move urine in waves|Their angled entry limits backflow
Bladder||Behind the pubic bone|A stretchable lining covers a muscle called the detrusor|Stores urine until emptying|Stretch receptors signal fullness
Urethra||From the bladder through the penis|A channel passes through the prostate|Carries urine or semen at different times|Sphincter muscles regulate urine flow
Testes||Within the scrotum|Coiled seminiferous tubules contain developing sperm|Produce sperm and testosterone|Sperm mature in the adjacent epididymis
Epididymis|Testes|Along the back of each testis|A tightly coiled duct links to the vas deferens|Supports sperm maturation and storage|Sperm develop motility during maturation
Vas deferens||From epididymis toward the prostate|Paired muscular ducts loop into the pelvis|Move sperm during emission|Each joins a seminal vesicle duct
Seminal vesicles||Behind the bladder|Paired glands connect to the ejaculatory ducts|Add fructose-rich fluid to semen|They supply much of semen volume
Prostate||Below the bladder|Glandular tissue surrounds part of the urethra|Adds enzyme-rich fluid to semen|Enlargement can affect urine flow
Penis|Urethra|External to the pelvis|Three columns of erectile tissue surround or lie beside the urethra|Provides a route for urination and semen delivery|Blood flow changes the firmness of erectile tissue
Skin||Covers the body surface|The epidermis overlies a connective tissue dermis|Limits fluid loss and protects against injury|Sweating supports temperature control
Thyroid|Airway|In front of the lower neck|Two lobes connect across the windpipe|Releases hormones affecting energy use|Iodine is needed to make these hormones
Adrenal glands|Kidneys|Above the kidneys|An outer cortex surrounds an inner medulla|Help regulate stress responses and salt balance|The medulla can release adrenaline
Pituitary gland|Brain|At the base of the brain|Two lobes connect to the hypothalamus|Coordinates several hormone systems|Its anterior lobe secretes growth hormone
Inner ear|Brain|Deep in the temporal bone|Contains the cochlea and vestibular organs|Supports hearing and balance|Hair cells translate movement into nerve signals`,
);
group(
  "Muscles",
  `
Diaphragm||Below the lungs|A dome of skeletal muscle separates chest and abdomen|Flattens during inhalation|The phrenic nerves control it
Intercostals|Lungs|Between adjacent ribs|Several layers cross in different directions|Move and stabilize the ribs during breathing|Some layers assist forceful expiration
Pectoralis major|Lungs|Across the front of the chest|A fan of fibers reaches the upper arm|Brings the arm toward the body|It helps with pushing
Deltoid|Arm|Over the shoulder|Three groups of fibers attach to the humerus|Raises the arm to the side|Front and back fibers also swing the arm
Biceps brachii|Arm|Front of the upper arm|Two heads join a tendon on the radius|Bends the elbow and turns the palm upward|It crosses the shoulder too
Triceps brachii|Arm|Back of the upper arm|Three heads attach to the ulna|Straightens the elbow|It helps push the body away from the floor
Masseter|Mouth|At the side of the jaw|Thick fibers run from cheekbone to mandible|Raises the jaw for chewing|It contracts when teeth clench
Orbicularis oculi|Eyes|Around each eye|Circular fibers surround the eyelids|Closes the lids for a blink|It helps spread tears
Sternocleidomastoid|Airway|Either side of the neck|Links the sternum and clavicle to the skull|Turns the face to the opposite side|Both sides together help flex the neck
Trapezius|Arm|Upper back and neck|Broad triangular fibers reach the shoulder blade|Moves and stabilizes the scapula|Upper fibers help shrug the shoulders
Latissimus dorsi|Arm|Across the lower back|Broad fibers converge on the humerus|Draws the upper arm down and back|It helps during climbing
Rectus abdominis|Small intestine|Front abdominal wall|Paired vertical strips connect pelvis and rib cage|Flexes the trunk|Tendinous bands create its segmented appearance
External oblique|Large intestine|Sides of the abdomen|Fibers run downward and inward|Rotates the trunk and compresses the abdomen|It works during coughing
Pelvic floor|Bladder|At the base of the pelvis|Several muscles form a supportive hammock|Supports bladder and bowel control|Relaxation helps empty the bowel
Gluteus maximus|Legs|Behind the pelvis|Large fibers attach to femur and iliotibial tract|Extends the hip|It helps with stair climbing
Quadriceps|Legs|Front of the thigh|Four muscles connect to the kneecap|Straighten the knee|They control descent into a chair
Hamstrings|Legs|Back of the thigh|Three main muscles form the group|Bend the knee and mostly extend the hip|They slow the swinging leg during running
Gastrocnemius|Legs|Back of the calf|Two heads join the Achilles tendon|Raises the heel|It crosses the knee and ankle
Soleus|Legs|Deep to the gastrocnemius|Broad fibers join the Achilles tendon|Points the foot downward|It helps maintain standing posture
Tibialis anterior|Legs|Front of the shin|Its tendon reaches the inner foot|Lifts the forefoot|It prevents toe drag during walking`,
);
group(
  "Cells",
  `
Neuron|Brain|Brain, spinal cord and peripheral nerves|A cell body extends processes including an axon|Sends electrical and chemical signals|Synapses connect neurons to other cells
Astrocyte|Brain|Throughout the central nervous system|Branching processes contact neurons and vessels|Regulates the environment around synapses|Supports the blood-brain barrier
Photoreceptor|Eyes|In the retina|Rods and cones contain light-sensitive pigments|Converts light into electrical changes|Cones support color vision
Red blood cell|Heart|Circulating blood|A flexible disc contains hemoglobin|Transports oxygen|Mature human red cells lack a nucleus
Neutrophil|Blood vessel|Blood and inflamed tissues|Its nucleus has several lobes|Engulfs microbes|It responds rapidly to many infections
B lymphocyte|Blood vessel|Blood and lymphatic tissues|A surface receptor recognizes particular antigens|Can become an antibody-producing plasma cell|Memory B cells support later responses
T lymphocyte|Blood vessel|Blood and lymphatic tissues|Its receptors recognize presented antigen|Different subsets coordinate immunity or kill infected cells|T cells mature in the thymus
Macrophage|Lungs|Many tissues including air sacs|A flexible membrane surrounds particles|Clears debris and microbes|Can present antigens to other immune cells
Cardiomyocyte|Heart|Muscular heart wall|Branched fibers connect at intercalated discs|Contracts to pump blood|Electrical connections synchronize nearby cells
Endothelial cell|Aorta|Inner lining of blood vessels|Thin cells form a continuous layer|Regulates exchange with tissues|Can release nitric oxide to relax vessels
Hepatocyte|Liver|Liver lobules|Metabolically active cells form plates|Processes nutrients and produces bile|Synthesizes albumin
Enterocyte|Small intestine|Surface of intestinal villi|Tiny microvilli form a brush border|Absorbs nutrients|Surface enzymes complete some digestion
Goblet cell|Large intestine|Intestinal and airway linings|Secretory granules hold mucins|Contributes to protective mucus|Mucus helps lubricate the colon
Parietal cell|Stomach|Glands of the stomach lining|Membrane pumps transport hydrogen ions|Produces stomach acid|Also releases intrinsic factor for vitamin B12 absorption
Beta cell|Stomach|Pancreatic islets behind the stomach|Secretory granules store insulin|Releases insulin when glucose rises|Insulin promotes glucose uptake in muscle
Keratinocyte|Skin|Outer layer of skin|Produces the structural protein keratin|Builds a protective barrier|Cells flatten as they approach the surface
Melanocyte|Skin|Base of the epidermis|Branching cells contain melanosomes|Produces the pigment melanin|Transfers pigment to nearby keratinocytes
Sperm cell|Testes|Produced inside seminiferous tubules|A head and midpiece connect to a flagellum|Carries a paternal chromosome set|A mature sperm usually has 23 chromosomes
Leydig cell|Testes|Between seminiferous tubules|Steroid-producing cell rich in specialized membranes|Makes testosterone|Responds to luteinizing hormone
Osteocyte|Legs|Within mineralized bone|Fine processes link neighboring cells|Senses mechanical strain|Helps coordinate bone remodeling`,
);
group(
  "Structures",
  `
Aorta||Leaves the left ventricle|Thick elastic layers surround its lumen|Delivers blood to systemic arteries|Elastic recoil maintains flow between beats
Coronary artery||On the heart surface|Branches penetrate the muscle|Supplies oxygen to heart tissue|An acute blockage can cause a heart attack
Blood vessel||Throughout the body|Arteries, veins and capillaries have different walls|Moves blood between organs|Capillaries allow exchange with tissues
Pelvic vessels||In the lower abdomen and pelvis|Branches of the iliac vessels supply local tissues|Carry blood to and from pelvic organs|Changes in vessel diameter regulate local flow
Ribs||Around the chest|Twelve pairs of curved bones form a cage|Protect the lungs and heart|Rib movement changes chest volume
Spine||From skull to pelvis|Stacked vertebrae surround the spinal canal|Supports weight and protects neural tissue|Discs distribute loads between vertebral bodies
Skull|Brain|Head|Multiple bones join along sutures|Protects the brain and supports the face|The lower jaw moves at paired joints
Femur|Legs|In the thigh|A rounded head joins the hip socket|Transfers weight toward the knee|It is the longest bone in the body
Humerus|Arm|Between shoulder and elbow|A long shaft connects two expanded ends|Provides leverage for arm movement|Its lower end meets the radius and ulna
Alveoli|Lungs|Ends of small respiratory passages|Thin air sacs sit beside capillaries|Exchange oxygen and carbon dioxide|Surfactant reduces surface tension
Nephron|Kidneys|Inside each kidney|A filtering tuft connects to a tubule|Filters blood plasma and adjusts urine composition|Tubules recover most filtered water
Villi|Small intestine|Small intestinal lining|Finger-shaped folds contain vessels|Increase the surface for absorption|A lymphatic channel takes up many dietary fats
Spinal cord|Spine|Inside the vertebral canal|Bundles of nerve fibers surround central gray matter|Relays signals between brain and body|Can coordinate reflexes locally
Retina|Eyes|Back of the eye|Several neural layers surround photoreceptors|Begins visual processing|The central fovea supports sharp detail`,
);
