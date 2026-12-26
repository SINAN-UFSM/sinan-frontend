import { z } from "zod";

import {
    defineNotificationType,
    educationLevelOptions,
    raceColorOptions,
    sexOptions,
    timeUnitOptions,
    yesNoUnknownOptions,
    type NotificationSectionDefinition,
} from "@/features/notifications/definitions/shared";

const optionalTextSchema = z.string().optional();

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
// 3. ANTECEDENTES EPIDEMIOLÓGICOS
// -----------------------------------------------------------------------------
const epidemiologicalSection = {
    id: "epidemiological",
    title: "Antecedentes Epidemiológicos",
    description: "Possível causa, situação vacinal antes da lesão e profilaxia pós-ferimento.",
    columns: 3,
    fields: [
        { name: "dt_first_symptoms", label: "Data dos Primeiros Sintomas", kind: "date", schema: z.string().min(1, "Data dos primeiros sintomas é obrigatória"), defaultValue: "" },
        { name: "dt_investigation", label: "Data da Investigação", kind: "date", schema: z.string().min(1, "Data obrigatória"), defaultValue: "" },
        { name: "occupation", label: "Ocupação", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        {
            name: "possible_cause",
            label: "Possível Causa",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - Injeção", value: "1" },
                { label: "2 - Laceração", value: "2" },
                { label: "3 - Queimadura", value: "3" },
                { label: "4 - Cirúrgica", value: "4" },
                { label: "5 - Perfuração", value: "5" },
                { label: "6 - Escoriação", value: "6" },
                { label: "7 - Abortamento Séptico", value: "7" },
                { label: "8 - Outros", value: "8" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        { name: "possible_cause_other", label: "Se outra causa, qual?", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        {
            name: "injury_site",
            label: "Local da Lesão",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - Membros Inferiores", value: "1" },
                { label: "2 - Membros Superiores", value: "2" },
                { label: "3 - Tronco", value: "3" },
                { label: "4 - Cabeça/Pescoço", value: "4" },
                { label: "5 - Cavidade Oral", value: "5" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },

        // Situação Vacinal (DTP, DT, dT, TT ou Tetravalente) antes da lesão
        {
            name: "vaccine_doses",
            label: "Número de Doses Aplicadas (antes da lesão)",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - Uma", value: "1" },
                { label: "2 - Duas", value: "2" },
                { label: "3 - Três", value: "3" },
                { label: "4 - Três + 1 Reforço", value: "4" },
                { label: "5 - Três + 2 Reforços", value: "5" },
                { label: "6 - Nunca Vacinado", value: "6" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        { name: "dt_last_dose", label: "Data da Última Dose", kind: "date", schema: optionalTextSchema, defaultValue: "" },

        // Profilaxia Pós-Ferimento
        {
            name: "post_injury_treatment",
            label: "Tratamento Específico e outras medidas (pós-ferimento)",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "",
            options: [
                { label: "1 - Soro Antitetânico", value: "1" },
                { label: "2 - Imunoglobulina", value: "2" },
                { label: "3 - Vacina", value: "3" },
                { label: "4 - Antibiótico", value: "4" },
                { label: "5 - Nenhum", value: "5" },
            ],
        },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 4. DADOS CLÍNICOS
// -----------------------------------------------------------------------------
const clinicalSection = {
    id: "clinical",
    title: "Dados Clínicos",
    description: "Manifestações clínicas, origem do caso e hospitalização.",
    columns: 3,
    fields: [
        { name: "symp_trismus", label: "Manifestação Clínica: Trismo", kind: "select", schema: z.string().min(1, "Campo obrigatório"), defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_risus_sardonicus", label: "Manifestação Clínica: Riso Sardônico", kind: "select", schema: z.string().min(1, "Campo obrigatório"), defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_opisthotonus", label: "Manifestação Clínica: Opistótono", kind: "select", schema: z.string().min(1, "Campo obrigatório"), defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_neck_stiffness", label: "Manifestação Clínica: Rigidez de Nuca", kind: "select", schema: z.string().min(1, "Campo obrigatório"), defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_abdominal_rigidity", label: "Manifestação Clínica: Rigidez Abdominal", kind: "select", schema: z.string().min(1, "Campo obrigatório"), defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_limb_rigidity", label: "Manifestação Clínica: Rigidez de Membros", kind: "select", schema: z.string().min(1, "Campo obrigatório"), defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_contracture_crises", label: "Manifestação Clínica: Crises de Contraturas", kind: "select", schema: z.string().min(1, "Campo obrigatório"), defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_others", label: "Manifestação Clínica: Outras", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_others_description", label: "Se outras manifestações clínicas, quais?", kind: "text", schema: optionalTextSchema, defaultValue: "" },

        {
            name: "case_origin",
            label: "Origem do Caso",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "",
            options: [
                { label: "1 - Notificação", value: "1" },
                { label: "2 - Busca Ativa", value: "2" },
                { label: "3 - Declaração de Óbito", value: "3" },
            ],
        },
        { name: "hospitalized", label: "Ocorreu hospitalização?", kind: "select", schema: z.string().min(1, "Campo obrigatório"), defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "dt_hospitalization", label: "Data da Internação", kind: "date", schema: optionalTextSchema, defaultValue: "", requiredWhen: [{ field: "hospitalized", values: ["yes"] }] },
        { name: "hospital_uf", label: "UF (Hospitalização)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "hospital_city", label: "Município de Hospitalização", kind: "text", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 5. MEDIDAS DE CONTROLE
// -----------------------------------------------------------------------------
const controlMeasuresSection = {
    id: "control_measures",
    title: "Medidas de Controle",
    description: "Medidas adotadas diante da ocorrência do caso.",
    columns: 3,
    fields: [
        { name: "measure_identify_susceptible", label: "Medida de Controle: Identificar população suscetível", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "measure_vaccinate_susceptible", label: "Medida de Controle: Vacinação da população suscetível", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "measure_coverage_analysis", label: "Medida de Controle: Análise de cobertura vacinal por faixa etária", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 6. CONCLUSÃO
// -----------------------------------------------------------------------------
const conclusionSection = {
    id: "conclusion",
    title: "Conclusão",
    description: "Classificação final, local provável da fonte de infecção e encerramento do caso.",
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

        // Local Provável da Fonte de Infecção
        {
            name: "infection_place",
            label: "Local provável da fonte de infecção",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - Domicílio", value: "1" },
                { label: "2 - Trabalho", value: "2" },
                { label: "3 - Via Pública", value: "3" },
                { label: "4 - Escola", value: "4" },
                { label: "5 - Campo", value: "5" },
                { label: "6 - Unidade de Saúde", value: "6" },
                { label: "7 - Outro local", value: "7" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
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
            requiredWhen: [{ field: "final_classification", values: ["1"] }],
        },
        { name: "infection_uf", label: "UF (Infecção)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "infection_country", label: "País (Infecção)", kind: "text", schema: optionalTextSchema, defaultValue: "", requiredWhen: [{ field: "autochthonous", values: ["2"] }] },
        { name: "infection_city", label: "Município (Infecção)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "infection_district", label: "Distrito (Infecção)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "infection_neighborhood", label: "Bairro (Infecção)", kind: "text", schema: optionalTextSchema, defaultValue: "" },

        {
            name: "case_evolution",
            label: "Evolução do Caso",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - Cura", value: "1" },
                { label: "2 - Óbito por tétano acidental", value: "2" },
                { label: "3 - Óbito por outras causas", value: "3" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        { name: "dt_death", label: "Data do Óbito", kind: "date", schema: optionalTextSchema, defaultValue: "", requiredWhen: [{ field: "case_evolution", values: ["2", "3"] }] },
        { name: "dt_closing", label: "Data do Encerramento", kind: "date", schema: optionalTextSchema, defaultValue: "", requiredWhen: [{ field: "final_classification", values: ["1", "2"] }] },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 7. INFORMAÇÕES COMPLEMENTARES
// -----------------------------------------------------------------------------
const additionalInformationSection = {
    id: "additional_information",
    title: "Informações Complementares",
    description: "Observações adicionais sobre o caso.",
    columns: 3,
    fields: [
        { name: "additional_observations", label: "Observações Adicionais", kind: "textarea", schema: optionalTextSchema, defaultValue: "", fullWidth: true },
    ],
} satisfies NotificationSectionDefinition;

const sections = [
    patientSection,
    residenceSection,
    epidemiologicalSection,
    clinicalSection,
    controlMeasuresSection,
    conclusionSection,
    additionalInformationSection,
] as const satisfies readonly NotificationSectionDefinition[];

export const accidentalTetanusNotificationDefinition = defineNotificationType({
    id: 136,
    slug: "accidental_tetanus",
    label: "Tétano Acidental",
    description: "Ficha de investigação para Tétano Acidental (CID10 A35). Caso suspeito: Todo paciente acima de 28 dias de vida que apresenta um ou mais dos seguintes sinais/sintomas: disfagia, trismo, riso sardônico, opistótono, contraturas musculares localizadas ou generalizadas, com ou sem espasmos, independente da situação vacinal, história prévia de tétano e de detecção ou não de solução de continuidade de pele ou mucosa.",
    sections,
});
