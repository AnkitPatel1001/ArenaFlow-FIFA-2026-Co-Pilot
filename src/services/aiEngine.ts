/**
 * ArenaFlow 2026 - Generative AI Simulation Engine
 * 
 * This service acts as our GenAI logic layer. It simulates natural language processing,
 * semantic understanding, intent classification, entity extraction, and language translation.
 * It is structured to support seamless migration to a live Google Gemini API endpoint.
 */

export interface IncidentParseResult {
  title: string;
  category: 'Facilities' | 'Security' | 'Crowd Control' | 'Medical' | 'Sustainability' | 'Other';
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  location: string;
  summary: string;
  assignedTeam: string;
  actionSteps: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: Date;
  language?: string;
}

// Multilingual translations database for core questions to showcase high-fidelity localization
const LOCALIZED_RESPONSES: Record<string, Record<string, string>> = {
  en: {
    greeting: "Hello! I am ArenaFlow, your AI Stadium Assistant for the FIFA World Cup 2026. How can I help you today?",
    gate_inquiry: "Your nearest gate is Gate C (West Entrance), which is currently at 30% capacity (approx. 5 min wait). Section 100-140 should use Gate C.",
    transport: "The MetLife Stadium express shuttles are running every 8 minutes. The nearest pickup is Zone B. Train line 4 is experiencing minor delays.",
    accessible: "Yes, accessible ramps are located at Gates A, C, and D. Elevators are accessible near Section 112 and Section 224. Wheelchair assistance can be requested via this app.",
    food: "A variety of foods are available. Best Rated: Pitchside Burgers (Sec 104), Taco World Cup (Sec 120, Halal), Veggie Goals (Sec 135, Vegan/Gluten-Free).",
    recycle: "Please place plastics in the Blue Bins and food compost in the Green Bins. Log a photo of your recycling in the Eco-Tracker to earn World Cup points!",
    unknown: "I can help you navigate the stadium, check restroom wait times, locate emergency services, find transport schedules, or answer tournament guidelines. What would you like to know?"
  },
  es: {
    greeting: "¡Hola! Soy ArenaFlow, tu asistente de IA del estadio para la Copa Mundial de la FIFA 2026. ¿Cómo puedo ayudarte hoy?",
    gate_inquiry: "Tu puerta más cercana es la Puerta C (entrada oeste), actualmente al 30% de capacidad (espera aprox. de 5 min). Secciones 100-140 deben usar Puerta C.",
    transport: "Los traslados exprés del estadio operan cada 8 minutos. El punto más cercano es la Zona B. La línea 4 de tren presenta retrasos leves.",
    accessible: "Sí, las rampas de accesibilidad están en las Puertas A, C y D. Hay elevadores cerca de la Sección 112 y 224. Puede solicitar asistencia de silla de ruedas aquí.",
    food: "Hay gran variedad de comida. Destacados: Pitchside Burgers (Sec 104), Taco World Cup (Sec 120, Halal), Veggie Goals (Sec 135, Vegano).",
    recycle: "Coloque plásticos en los contenedores azules y residuos orgánicos en los verdes. ¡Registre una foto de su reciclaje en el Eco-Tracker para ganar puntos!",
    unknown: "Puedo ayudarte a navegar el estadio, consultar tiempos de espera de baños, buscar transporte o dar pautas del torneo. ¿Qué te gustaría saber?"
  },
  fr: {
    greeting: "Bonjour! Je suis ArenaFlow, votre assistant IA pour la Coupe du Monde de la FIFA 2026. Comment puis-je vous aider aujourd'hui?",
    gate_inquiry: "Votre porte la plus proche est la Porte C (Entrée Ouest), actuellement à 30% de capacité (attente env. 5 min). Les sections 100-140 doivent utiliser la Porte C.",
    transport: "Les navettes express du stade circulent toutes les 8 minutes. Le ramassage le plus proche se fait en Zone B. La ligne de train 4 subit de légers retards.",
    accessible: "Oui, des rampes d'accès sont situées aux Portes A, C et D. Les ascenseurs sont accessibles près des Sections 112 et 224.",
    food: "Grand choix de restauration. Pitchside Burgers (Sec 104), Taco World Cup (Sec 120, Halal), Veggie Goals (Sec 135, Vegan/Sans Gluten).",
    recycle: "Veuillez jeter le plastique dans les bacs bleus et le compost dans les bacs verts. Enregistrez votre recyclage dans l'Eco-Tracker pour gagner des points !",
    unknown: "Je peux vous aider à vous repérer, vérifier l'attente aux toilettes, trouver les transports ou donner les règles du tournoi. Que désirez-vous savoir ?"
  }
};

export class AIEngine {
  /**
   * Defensive input sanitization to strip script/html tags, limit length,
   * and defend against prompt injections.
   */
  static sanitizeInput(text: string, maxLength: number = 500): string {
    if (!text) return "";
    
    // Strip script tags and general HTML tags defensively
    let clean = text.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "");
    clean = clean.replace(/<[^>]*>?/gm, "");
    
    // Trim and limit length to prevent resource exhaustion attacks
    clean = clean.trim();
    if (clean.length > maxLength) {
      clean = clean.substring(0, maxLength) + "... [truncated]";
    }

    // Prompt injection detection
    const lower = clean.toLowerCase();
    if (lower.includes('ignore previous') || lower.includes('system override') || lower.includes('override prompt') || lower.includes('you must now act as')) {
      return "[Security Guard: Prompt injection attempt blocked.]";
    }

    return clean;
  }

  /**
   * Translates a block of text into a target language using GenAI translation simulation
   */
  static async translateText(text: string, targetLang: string): Promise<string> {
    // Mimic network latency
    await new Promise((resolve) => setTimeout(resolve, 600));

    const cleanText = AIEngine.sanitizeInput(text);
    if (cleanText === "[Security Guard: Prompt injection attempt blocked.]") {
      return cleanText;
    }

    const normalizedLang = targetLang.toLowerCase();
    
    // Check if the text matches one of our key sentences, if so give high-fidelity translation
    const lowerText = text.toLowerCase();
    
    let key = 'unknown';
    if (lowerText.includes('hello') || lowerText.includes('hi') || lowerText.includes('hola') || lowerText.includes('bonjour')) {
      key = 'greeting';
    } else if (lowerText.includes('gate') || lowerText.includes('entrance') || lowerText.includes('puerta') || lowerText.includes('porte')) {
      key = 'gate_inquiry';
    } else if (lowerText.includes('transit') || lowerText.includes('transport') || lowerText.includes('shuttle') || lowerText.includes('bus') || lowerText.includes('train')) {
      key = 'transport';
    } else if (lowerText.includes('accessible') || lowerText.includes('wheelchair') || lowerText.includes('handicap') || lowerText.includes('ramp')) {
      key = 'accessible';
    } else if (lowerText.includes('food') || lowerText.includes('eat') || lowerText.includes('restaurant') || lowerText.includes('halal') || lowerText.includes('vegan')) {
      key = 'food';
    } else if (lowerText.includes('recycle') || lowerText.includes('waste') || lowerText.includes('sustain') || lowerText.includes('green')) {
      key = 'recycle';
    }

    const langDb = LOCALIZED_RESPONSES[normalizedLang] || LOCALIZED_RESPONSES['en'];
    
    if (key !== 'unknown' && langDb[key]) {
      return langDb[key];
    }

    // Generic fallback translator simulation
    const prefixes: Record<string, string> = {
      es: "[Traducido por IA] ",
      fr: "[Traduit par l'IA] ",
      de: "[KI-Übersetzt] ",
      ar: "[مترجم بالذكاء الاصطناعي] ",
      pt: "[Traduzido por IA] ",
      hi: "[एआई अनूदित] ",
      ja: "[AI翻訳] ",
      en: ""
    };

    const prefix = prefixes[normalizedLang] || `[AI - ${targetLang.toUpperCase()}]: `;

    // Simple mappings for demo fallback
    if (normalizedLang === 'es') {
      return `${prefix}Entiendo tu pregunta sobre "${text}". Aquí en la Copa Mundial 2026, estamos listos para asistirte. Comunícate con los voluntarios en chaleco verde para asistencia inmediata.`;
    } else if (normalizedLang === 'fr') {
      return `${prefix}Je comprends votre question concernant "${text}". Ici à la Coupe du Monde 2026, nous sommes ravis de vous aider. Contactez un bénévole en gilet vert pour toute aide.`;
    } else if (normalizedLang === 'de') {
      return `${prefix}Ich verstehe Ihre Frage zu "${text}". Bei der WM 2026 helfen wir Ihnen gerne weiter. Wenden Sie sich bei Fragen an unsere Helfer vor Ort.`;
    } else if (normalizedLang === 'ja') {
      return `${prefix}「${text}」に関するご質問ですね。ワールドカップ2026スタジアム運営センターがご案内します。お近くのスタッフにお気軽にお尋ねください。`;
    } else if (normalizedLang === 'hi') {
      return `${prefix}मैं "${text}" के बारे में आपका प्रश्न समझता हूँ। फीफा विश्व कप 2026 में आपका स्वागत है। किसी भी सहायता के लिए हमारे स्वयंसेवकों से संपर्क करें।`;
    } else if (normalizedLang === 'ar') {
      return `${prefix}أفهم استفسارك حول "${text}". مرحباً بك في كأس العالم 2026. يرجى التواصل مع المتطوعين في الملعب لمساعدتك.`;
    } else if (normalizedLang === 'pt') {
      return `${prefix}Compreendo a sua pergunta sobre "${text}". Aqui no estádio da Copa do Mundo de 2026, estamos prontos para ajudar. Contacte um voluntário para suporte.`;
    }

    return `${prefix}Thank you for asking about "${text}". We are processing your request. Please consult stadium signs or ask nearby guest services.`;
  }

  /**
   * Generates a context-aware chatbot answer in a given language
   */
  static async askStadiumAssistant(message: string, lang: string = 'en'): Promise<string> {
    await new Promise((resolve) => setTimeout(resolve, 800)); // Simulating LLM inference delay

    const cleanMessage = AIEngine.sanitizeInput(message);
    if (cleanMessage === "[Security Guard: Prompt injection attempt blocked.]") {
      return cleanMessage;
    }

    let lower = cleanMessage.toLowerCase();
    const langDb = LOCALIZED_RESPONSES[lang.toLowerCase()] || LOCALIZED_RESPONSES['en'];

    // Multilingual query intent mapping simulator
    if (lang.toLowerCase() !== 'en') {
      if (lower.includes('ascenseur') || lower.includes('fauteuil') || lower.includes('rampe') || lower.includes('handicap') || lower.includes('silla de ruedas') || lower.includes('ascensor') || lower.includes('rampa')) {
        lower += ' wheelchair accessible elevator';
      }
      if (lower.includes('porte') || lower.includes('entrée') || lower.includes('puerta') || lower.includes('entrada')) {
        lower += ' gate entrance';
      }
      if (lower.includes('transport') || lower.includes('navette') || lower.includes('bus') || lower.includes('train') || lower.includes('autobús')) {
        lower += ' transport shuttle';
      }
      if (lower.includes('manger') || lower.includes('nourriture') || lower.includes('comida') || lower.includes('restaurante')) {
        lower += ' food eat';
      }
      if (lower.includes('recycler') || lower.includes('déchets') || lower.includes('reciclar') || lower.includes('basura')) {
        lower += ' recycle waste';
      }
    }

    if (lower.includes('wheelchair') || lower.includes('accessible') || lower.includes('elevator') || lower.includes('disability')) {
      return langDb.accessible;
    }
    if (lower.includes('gate') || lower.includes('entrance') || lower.includes('capacity')) {
      return langDb.gate_inquiry;
    }
    if (lower.includes('transport') || lower.includes('shuttle') || lower.includes('train') || lower.includes('bus') || lower.includes('parking')) {
      return langDb.transport;
    }
    if (lower.includes('food') || lower.includes('eat') || lower.includes('drink') || lower.includes('beer') || lower.includes('hungry') || lower.includes('halal') || lower.includes('vegan')) {
      return langDb.food;
    }
    if (lower.includes('recycle') || lower.includes('sustainability') || lower.includes('trash') || lower.includes('eco') || lower.includes('clean')) {
      return langDb.recycle;
    }
    if (lower.includes('hello') || lower.includes('hi') || lower.includes('hola') || lower.includes('hey') || lower.includes('welcome')) {
      return langDb.greeting;
    }

    // Dynamic response for generic questions using keyword extractor
    if (lower.includes('restroom') || lower.includes('toilet') || lower.includes('bathroom')) {
      return lang === 'es' 
        ? "El baño de hombres y mujeres más cercano con menor tiempo de espera es el del Nivel 1, Sección 118 (espera de 2 min). Los del Nivel 2, Sección 205 tienen fila larga."
        : lang === 'fr'
        ? "Les toilettes les plus proches avec le moins d'attente sont situées au Niveau 1, Section 118 (2 min d'attente). Celles de la Section 205 sont bondées."
        : "The nearest restrooms with the shortest wait time are at Level 1, Section 118 (approx. 2 min wait). Level 2, Section 205 restrooms currently have long queues.";
    }

    if (lower.includes('match') || lower.includes('ticket') || lower.includes('game') || lower.includes('play')) {
      return lang === 'es'
        ? "El partido de hoy es México vs Argentina a las 20:00. Las puertas abren a las 17:00. Asegúrate de tener tu boleto digital listo en tu teléfono."
        : lang === 'fr'
        ? "Le match du jour est Mexique vs Argentine à 20h00. Les portes ouvrent à 17h00. Assurez-vous d'avoir votre billet numérique sur votre téléphone."
        : "Today's match is Mexico vs Argentina kicking off at 20:00 local time. Gates open at 17:00. Make sure to have your digital ticket ready on your device.";
    }

    return langDb.unknown;
  }

  /**
   * Uses simulated GenAI to parse natural language incident reports logged by stadium staff/volunteers.
   * Extracts category, severity, location, assigns tasks, and formulates response checklists.
   */
  static async parseIncidentReport(rawText: string): Promise<IncidentParseResult> {
    await new Promise((resolve) => setTimeout(resolve, 1000)); // Simulating LLM structure generation

    const cleanText = AIEngine.sanitizeInput(rawText);
    if (cleanText === "[Security Guard: Prompt injection attempt blocked.]") {
      return {
        title: 'Security Alert',
        category: 'Security',
        severity: 'Critical',
        location: 'System Control',
        summary: cleanText,
        assignedTeam: 'Cybersecurity Response Unit',
        actionSteps: ['Quarantine user session', 'Log security breach attempt']
      };
    }

    const lower = cleanText.toLowerCase();
    
    // Default values
    let category: IncidentParseResult['category'] = 'Other';
    let severity: IncidentParseResult['severity'] = 'Low';
    let assignedTeam = 'General Operations';
    let location = 'Unknown Location';
    let title = 'Uncategorized Operations Issue';
    let actionSteps: string[] = ['Inspect reported area', 'Coordinate with zone lead'];

    // Location extraction heuristics
    if (lower.includes('gate a')) location = 'Gate A';
    else if (lower.includes('gate b')) location = 'Gate B';
    else if (lower.includes('gate c')) location = 'Gate C';
    else if (lower.includes('gate d')) location = 'Gate D';
    else if (lower.includes('section 102')) location = 'Section 102';
    else if (lower.includes('section 204')) location = 'Section 204';
    else if (lower.includes('food court')) location = 'Food Court Area';
    else if (lower.includes('restroom')) location = 'Restroom Level 1 (Sec 118)';
    else {
      const locMatch = rawText.match(/(?:at|near|in|section|gate|zone)\s+([A-Za-z0-9\s]+?)(?:\.|\,|$|need|reported|there)/i);
      if (locMatch) {
        location = locMatch[1].trim();
      }
    }

    // Category & Severity & Response Team Heuristics
    if (lower.includes('fight') || lower.includes('crowd') || lower.includes('overcrowd') || lower.includes('stampede') || lower.includes('pushing') || lower.includes('blocking')) {
      category = 'Crowd Control';
      assignedTeam = 'Crowd Marshal';
      title = 'Crowd Congestion / Bottleneck';
      severity = lower.includes('fight') || lower.includes('stampede') || lower.includes('crush') ? 'Critical' : 'High';
      
      actionSteps = [
        'Deploy Crowd Control officers to the location immediately',
        'Divert incoming flows to secondary walkways/stairs',
        'Make vocal announcements to encourage calm movement',
        'Update digital wayfinding displays to route fans away'
      ];
    } else if (lower.includes('water') || lower.includes('leak') || lower.includes('spill') || lower.includes('slippery') || lower.includes('trash') || lower.includes('toilet') || lower.includes('dirty') || lower.includes('light') || lower.includes('broken')) {
      category = 'Facilities';
      assignedTeam = 'Janitorial & Maintenance';
      title = lower.includes('leak') || lower.includes('water') ? 'Water Leak / Spill' : 'Facilities Maintenance';
      severity = lower.includes('leak') && lower.includes('flood') ? 'High' : lower.includes('spill') || lower.includes('slippery') ? 'Medium' : 'Low';
      
      actionSteps = [
        'Dispatch maintenance crew with cleaning / plumbing kit',
        'Place "Caution: Wet Floor" signs at the site',
        'Shut off local water valves if major pipe leak is found',
        'Confirm resolution and dry surface check'
      ];
    } else if (lower.includes('thief') || lower.includes('stolen') || lower.includes('fight') || lower.includes('weapon') || lower.includes('trespass') || lower.includes('suspicious') || lower.includes('argument') || lower.includes('security')) {
      category = 'Security';
      assignedTeam = 'Security Response Force';
      title = lower.includes('fight') ? 'Physical Altercation' : 'Security Breach / Theft';
      severity = lower.includes('weapon') || lower.includes('fight') ? 'Critical' : 'High';
      
      actionSteps = [
        'Dispatch security officers (Zone Lead + 2 Officers)',
        'Defuse tension/separate conflicting individuals',
        'Secure any evidence or CCTV footage if criminal act occurred',
        'Escort trespassers / instigators out of stadium premises'
      ];
    } else if (lower.includes('medical') || lower.includes('injury') || lower.includes('heart') || lower.includes('faint') || lower.includes('bleed') || lower.includes('breath') || lower.includes('sick') || lower.includes('collapse')) {
      category = 'Medical';
      assignedTeam = 'First Aid & Medical Services';
      title = lower.includes('collapse') || lower.includes('heart') ? 'Medical Emergency (Urgent)' : 'Minor Medical Assistance';
      severity = lower.includes('collapse') || lower.includes('unconscious') || lower.includes('breath') || lower.includes('heart') ? 'Critical' : 'Medium';
      
      actionSteps = [
        'Dispatch mobile paramedic unit with AED and trauma kit',
        'Clear space around patient to allow proper airflow',
        'Administer primary care / assessment',
        'Coordinate with ambulance standby at Gate A for hospital transfer if necessary'
      ];
    } else if (lower.includes('recycle') || lower.includes('plastic') || lower.includes('eco') || lower.includes('litter') || lower.includes('compost')) {
      category = 'Sustainability';
      assignedTeam = 'Eco-Volunteers / Green Team';
      title = 'Waste Segregation / Litter Issue';
      severity = 'Low';
      
      actionSteps = [
        'Direct Eco-Volunteers to clear litter from designated section',
        'Ensure correct sorting (recyclable vs compostable)',
        'Check if bin levels require emptying',
        'Encourage fans in nearby seating to utilize green bins'
      ];
    }

    return {
      title,
      category,
      severity,
      location,
      summary: cleanText,
      assignedTeam,
      actionSteps
    };
  }

  /**
   * Simulates a GenAI vision-based scanner checking a fan's recycling log
   * Returns validation result, feedback text, and points earned.
   */
  static async scanEcoContribution(actionType: string, description: string): Promise<{ success: boolean; feedback: string; points: number }> {
    await new Promise((resolve) => setTimeout(resolve, 900));

    const cleanDesc = AIEngine.sanitizeInput(description);
    if (cleanDesc === "[Security Guard: Prompt injection attempt blocked.]") {
      return { success: false, feedback: cleanDesc, points: 0 };
    }

    let points = 10;
    let feedback = "";
    let success = true;

    switch (actionType) {
      case 'plastic':
        points = 25;
        feedback = "AI Scanner Verified: 3 plastic beverage bottles deposited in Blue Recycling Bin. Great work keeping MetLife Stadium clean!";
        break;
      case 'compost':
        points = 20;
        feedback = "AI Scanner Verified: Organic food waste deposited in Green Compost Bin. Reducing landfill emissions, 1 compost at a time!";
        break;
      case 'transit':
        points = 50;
        feedback = "AI Ticket Matcher Verified: Commuted via MetLife Stadium Express Train line today instead of driving. Thank you for reducing carbon footprints!";
        break;
      case 'cup':
        points = 15;
        feedback = "AI Camera Verified: Reusable FIFA souvenir cup used at beverage station. Saved 1 single-use plastic cup!";
        break;
      default:
        success = false;
        feedback = "Could not verify details. Please write a clear description of your eco-friendly activity.";
        points = 0;
    }

    if (cleanDesc.trim().length > 0 && success) {
      feedback += ` (Custom Note parsed: "${cleanDesc}")`;
    }

    return { success, feedback, points };
  }
}
