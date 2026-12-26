import { z } from "zod";

import {
    defineNotificationType,
    educationLevelOptions,
    raceColorOptions,
    sexOptions,
    timeUnitOptions,
    yesNoUnknownOptions,
    type NotificationFieldOption,
    type NotificationSectionDefinition,
} from "@/features/notifications/definitions/shared";

const optionalTextSchema = z.string().optional();

const serologyResultOptions = [
    { label: "1 - Reagente", value: "1" },
    { label: "2 - Não reagente", value: "2" },
    { label: "3 - Inconclusivo", value: "3" },
    { label: "4 - Não realizado", value: "4" },
] satisfies NotificationFieldOption[];

const tissueResultOptions = [
    { label: "1 - Positivo", value: "1" },
    { label: "2 - Negativo", value: "2" },
    { label: "3 - Inconclusivo", value: "3" },
    { label: "4 - Não realizado", value: "4" },
] satisfies NotificationFieldOption[];

// -----------------------------------------------------------------------------
// 1. DADOS DO PACIENTE
// -----------------------------------------------------------------------------
const patientSection = {
    id: "patient",
    title: "Dados do Paciente",
    description: "Capture o retrato do paciente na notificação, mesmo quando ele já existe no cadastro geral.",
    columns: 3,
    fields: [
        { name: "patient_name", label: "Nome", kind: "text", schema: z.string().min(3, "Nome obrigatório"), defaultValue: "" },
        { name: "patient_cpf", label: "CPF", kind: "text", schema: z.string().min(11, "CPF obrigatório"), defaultValue: "" },
        { name: "patient_birth_date", label: "Data de nascimento", kind: "date", schema: z.string().min(1, "Data de nascimento obrigatória"), defaultValue: "" },
        { name: "patient_age_unit", label: "Idade (Unidade)", kind: "select", schema: optionalTextSchema, defaultValue: "", options: timeUnitOptions },
        { name: "patient_age_value", label: "Idade (Valor)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "sex", label: "Sexo", kind: "select", schema: z.string().min(1, "Sexo obrigatório"), defaultValue: "", options: sexOptions },
        {
            name: "pregnant",
            label: "Gestante",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "6",
            options: [
                { label: "1 - 1º Trimestre", value: "1" },
                { label: "2 - 2º Trimestre", value: "2" },
                { label: "3 - 3º Trimestre", value: "3" },
                { label: "4 - Idade gestacional ignorada", value: "4" },
                { label: "5 - Não", value: "5" },
                { label: "6 - Não se aplica", value: "6" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        { name: "race_color", label: "Raça/Cor", kind: "select", schema: z.string().min(1, "Raça/Cor obrigatória"), defaultValue: "unknown", options: raceColorOptions },
        {
            name: "education_level",
            label: "Escolaridade",
            kind: "select",
            schema: z.string().min(1, "Escolaridade obrigatória"),
            defaultValue: "unknown",
            options: [
                ...educationLevelOptions,
                { label: "Não se aplica", value: "not_applicable" }
            ],
        },
        { name: "sus_card_number", label: "Cartão SUS", kind: "text", schema: z.string().min(1, "Cartão SUS obrigatório"), defaultValue: "" },
        { name: "mother_name", label: "Nome da mãe", kind: "text", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 2. DADOS DE RESIDÊNCIA
// -----------------------------------------------------------------------------
const residenceSection = {
    id: "residence",
    title: "Dados de Residência",
    description: "Informações de endereço de residência do paciente.",
    columns: 3,
    fields: [
        { name: "residence_state", label: "UF", kind: "text", schema: z.string().min(2, "UF obrigatória"), defaultValue: "" },
        { name: "residence_city", label: "Município de Residência", kind: "text", schema: z.string().min(1, "Município obrigatório"), defaultValue: "" },
        { name: "residence_district", label: "Distrito", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_neighborhood", label: "Bairro", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_street", label: "Logradouro (rua, avenida,...)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_number", label: "Número", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_complement", label: "Complemento (apto., casa, ...)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_geo1", label: "Geo campo 1", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_geo2", label: "Geo campo 2", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_reference", label: "Ponto de Referência", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_cep", label: "CEP", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_phone", label: "(DDD) Telefone", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        {
            name: "residence_zone",
            label: "Zona",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - Urbana", value: "1" },
                { label: "2 - Rural", value: "2" },
                { label: "3 - Periurbana", value: "3" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        { name: "residence_country", label: "País (se residente fora do Brasil)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 3. DADOS CLÍNICOS
// -----------------------------------------------------------------------------
const clinicalSection = {
    id: "clinical",
    title: "Dados Clínicos",
    description: "Dados da investigação e sinais ou sintomas apresentados.",
    columns: 3,
    fields: [
        { name: "dt_first_symptoms", label: "Data dos Primeiros Sintomas", kind: "date", schema: z.string().min(1, "Data dos primeiros sintomas é obrigatória"), defaultValue: "" },
        { name: "dt_investigation", label: "Data da Investigação", kind: "date", schema: z.string().min(1, "Data obrigatória"), defaultValue: "" },
        { name: "occupation", label: "Ocupação", kind: "text", schema: optionalTextSchema, defaultValue: "" },

        // Sinais e Sintomas
        { name: "symp_fever", label: "Sintoma: Febre", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_headache", label: "Sintoma: Cefaleia", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_abdominal_pain", label: "Sintoma: Dor abdominal", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_myalgia", label: "Sintoma: Mialgia", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_nausea_vomiting", label: "Sintoma: Náusea/Vômito", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_rash", label: "Sintoma: Exantema", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_diarrhea", label: "Sintoma: Diarreia", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_jaundice", label: "Sintoma: Icterícia", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_conjunctival_hyperemia", label: "Sintoma: Hiperemia conjuntival", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_hepatomegaly_splenomegaly", label: "Sintoma: Hepatomegalia/Esplenomegalia", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_petechiae", label: "Sintoma: Petéquias", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_hemorrhagic_manifestations", label: "Sintoma: Manifestações hemorrágicas", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_lymphadenopathy", label: "Sintoma: Linfadenopatia", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_seizure", label: "Sintoma: Convulsão", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_limb_necrosis", label: "Sintoma: Necrose de extremidades", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_prostration", label: "Sintoma: Prostração", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_shock_hypotension", label: "Sintoma: Choque/Hipotensão", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_stupor_coma", label: "Sintoma: Estupor/Coma", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_hemorrhagic_suffusion", label: "Sintoma: Sufusão hemorrágica", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_respiratory_changes", label: "Sintoma: Alterações respiratórias", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_oliguria_anuria", label: "Sintoma: Oligúria/Anúria", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_others", label: "Sintoma: Outro(s)", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_others_description", label: "Se Outro(s), quais?", kind: "text", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 4. EPIDEMIOLOGIA
// -----------------------------------------------------------------------------
const epidemiologicalSection = {
    id: "epidemiological",
    title: "Epidemiologia",
    description: "Situação/exposição de risco nas últimas duas semanas (14 dias).",
    columns: 3,
    fields: [
        { name: "animal_contact_tick", label: "Contato com animais: Carrapato", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "animal_contact_capybara", label: "Contato com animais: Capivara", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "animal_contact_dog_cat", label: "Contato com animais: Cão/Gato", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "animal_contact_cattle", label: "Contato com animais: Bovinos", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "animal_contact_horses", label: "Contato com animais: Equinos", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "animal_contact_others", label: "Contato com animais: Outros animais", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "animal_contact_others_description", label: "Se outros animais, quais?", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "visited_natural_environments", label: "Frequentou ambientes com mata, floresta, rios, cachoeiras, etc.?", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 5. TRATAMENTO
// -----------------------------------------------------------------------------
const treatmentSection = {
    id: "treatment",
    title: "Tratamento",
    description: "Informações sobre hospitalização.",
    columns: 3,
    fields: [
        { name: "hospitalized", label: "Ocorreu Hospitalização?", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "dt_hospitalization", label: "Data da Internação", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "dt_discharge", label: "Data da Alta", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "hospital_uf", label: "UF (Hospital)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "hospital_city", label: "Município do Hospital", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "hospital_name", label: "Nome do Hospital", kind: "text", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 6. DADOS LABORATORIAIS ESPECÍFICOS
// -----------------------------------------------------------------------------
const laboratorySection = {
    id: "laboratory",
    title: "Dados Laboratoriais Específicos",
    description: "Resultados de sorologia, isolamento, histopatologia e imuno-histoquímica.",
    columns: 3,
    fields: [
        { name: "lab_diagnosis", label: "Diagnóstico laboratorial", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },

        // Sorologia
        { name: "dt_collection_s1", label: "Data da Coleta S1", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "serology_igm_s1", label: "Sorologia IgM S1", kind: "select", schema: optionalTextSchema, defaultValue: "4", options: serologyResultOptions },
        { name: "serology_igm_titer_s1", label: "Título IgM S1 (Ex: 1:___)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "serology_igg_s1", label: "Sorologia IgG S1", kind: "select", schema: optionalTextSchema, defaultValue: "4", options: serologyResultOptions },
        { name: "serology_igg_titer_s1", label: "Título IgG S1 (Ex: 1:___)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "dt_collection_s2", label: "Data da Coleta S2", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "serology_igm_s2", label: "Sorologia IgM S2", kind: "select", schema: optionalTextSchema, defaultValue: "4", options: serologyResultOptions },
        { name: "serology_igm_titer_s2", label: "Título IgM S2 (Ex: 1:___)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "serology_igg_s2", label: "Sorologia IgG S2", kind: "select", schema: optionalTextSchema, defaultValue: "4", options: serologyResultOptions },
        { name: "serology_igg_titer_s2", label: "Título IgG S2 (Ex: 1:___)", kind: "text", schema: optionalTextSchema, defaultValue: "" },

        // Isolamento
        { name: "dt_isolation_collection", label: "Data da Coleta (Isolamento)", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        {
            name: "isolation_result",
            label: "Resultado do Isolamento",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "3",
            options: [
                { label: "1 - Detectado", value: "1" },
                { label: "2 - Não detectado", value: "2" },
                { label: "3 - Não realizado", value: "3" },
            ],
        },
        { name: "isolation_agent", label: "Agente (Isolamento)", kind: "text", schema: optionalTextSchema, defaultValue: "" },

        { name: "histopathology_result", label: "Resultado da Histopatologia", kind: "select", schema: optionalTextSchema, defaultValue: "4", options: tissueResultOptions },
        { name: "immunohistochemistry_result", label: "Resultado da Imuno-histoquímica", kind: "select", schema: optionalTextSchema, defaultValue: "4", options: tissueResultOptions },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 7. CONCLUSÃO
// -----------------------------------------------------------------------------
const conclusionSection = {
    id: "conclusion",
    title: "Conclusão",
    description: "Classificação final, local provável de infecção e encerramento do caso.",
    columns: 3,
    fields: [
        {
            name: "final_classification",
            label: "Classificação Final",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "",
            options: [
                { label: "1 - Confirmado", value: "1" },
                { label: "2 - Descartado", value: "2" },
            ],
        },
        {
            name: "confirmation_criterion",
            label: "Critério de Confirmação/Descarte",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "",
            options: [
                { label: "1 - Laboratório", value: "1" },
                { label: "2 - Clínico-Epidemiológico", value: "2" },
                { label: "3 - Clínico", value: "3" },
            ],
        },
        { name: "discarded_diagnosis", label: "Se descartado, especificar diagnóstico", kind: "text", schema: optionalTextSchema, defaultValue: "" },

        // Local Provável da Fonte de Infecção
        {
            name: "autochthonous",
            label: "O caso é autóctone do município de residência?",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "",
            options: [
                { label: "1 - Sim", value: "1" },
                { label: "2 - Não", value: "2" },
                { label: "3 - Indeterminado", value: "3" },
            ],
        },
        { name: "infection_uf", label: "UF (Infecção)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "infection_country", label: "País (Infecção)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "infection_city", label: "Município (Infecção)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "infection_district", label: "Distrito (Infecção)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "infection_neighborhood", label: "Bairro (Infecção)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        {
            name: "infection_zone",
            label: "Zona (Infecção)",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - Urbana", value: "1" },
                { label: "2 - Rural", value: "2" },
                { label: "3 - Periurbana", value: "3" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        {
            name: "infection_environment",
            label: "Ambiente (Infecção)",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - Domiciliar", value: "1" },
                { label: "2 - Trabalho", value: "2" },
                { label: "3 - Lazer", value: "3" },
                { label: "4 - Outro", value: "4" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },

        { name: "work_related", label: "Doença Relacionada ao Trabalho", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        {
            name: "case_evolution",
            label: "Evolução do Caso",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - Cura", value: "1" },
                { label: "2 - Óbito por febre maculosa", value: "2" },
                { label: "3 - Óbito por outra causa", value: "3" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        { name: "dt_death", label: "Data do Óbito", kind: "date", schema: optionalTextSchema, defaultValue: "", requiredWhen: [{ field: "case_evolution", values: ["2", "3"] }] },
        { name: "dt_closing", label: "Data do Encerramento", kind: "date", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

const sections = [
    patientSection,
    residenceSection,
    clinicalSection,
    epidemiologicalSection,
    treatmentSection,
    laboratorySection,
    conclusionSection,
] as const satisfies readonly NotificationSectionDefinition[];

export const spottedFeverNotificationDefinition = defineNotificationType({
    id: 133,
    slug: "spotted_fever",
    label: "Febre Maculosa / Rickettsioses",
    description: "Ficha de investigação para Febre Maculosa / Rickettsioses (CID10 A77.9). Caso suspeito: Indivíduo que apresente febre, cefaleia, mialgia e história de picada de carrapatos e/ou contato com animais domésticos e/ou silvestres e/ou tenha frequentado área sabidamente de transmissão de febre maculosa nos últimos 15 dias e/ou apresente exantema máculo-papular ou manifestações hemorrágicas.",
    sections,
});
