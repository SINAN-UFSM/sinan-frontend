import { z } from "zod";

import {
    defineNotificationType,
    raceColorOptions,
    sexOptions,
    timeUnitOptions,
    yesNoUnknownOptions,
    type NotificationSectionDefinition,
} from "@/features/notifications/definitions/shared";

const optionalTextSchema = z.string().optional();

// -----------------------------------------------------------------------------
// 1. DADOS DO PACIENTE
// Na ficha do recém-nascido, Gestante e Escolaridade não são preenchidos.
// -----------------------------------------------------------------------------
const patientSection = {
    id: "patient",
    title: "Dados do Paciente",
    description: "Capture o retrato do paciente na notificação, mesmo quando ele já existe no cadastro geral.",
    columns: 3,
    fields: [
        { name: "patient_name", label: "Nome", kind: "text", schema: z.string().min(3, "Nome obrigatório"), defaultValue: "" },
        { name: "patient_cpf", label: "CPF", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "patient_birth_date", label: "Data de nascimento", kind: "date", schema: z.string().min(1, "Data de nascimento obrigatória"), defaultValue: "" },
        { name: "patient_age_unit", label: "Idade (Unidade)", kind: "select", schema: optionalTextSchema, defaultValue: "", options: timeUnitOptions },
        { name: "patient_age_value", label: "Idade (Valor)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "sex", label: "Sexo", kind: "select", schema: z.string().min(1, "Sexo obrigatório"), defaultValue: "", options: sexOptions },
        { name: "race_color", label: "Raça/Cor", kind: "select", schema: z.string().min(1, "Raça/Cor obrigatória"), defaultValue: "unknown", options: raceColorOptions },
        { name: "sus_card_number", label: "Cartão SUS", kind: "text", schema: optionalTextSchema, defaultValue: "" },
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
// 3. ANTECEDENTES EPIDEMIOLÓGICOS (MÃE)
// -----------------------------------------------------------------------------
const motherEpidemiologicalSection = {
    id: "mother_epidemiological",
    title: "Antecedentes Epidemiológicos (Mãe)",
    description: "Pré-natal, vacinação contra tétano e histórico da mãe.",
    columns: 3,
    fields: [
        { name: "dt_first_symptoms", label: "Data dos Primeiros Sintomas", kind: "date", schema: z.string().min(1, "Data dos primeiros sintomas é obrigatória"), defaultValue: "" },
        { name: "dt_investigation", label: "Data da Investigação", kind: "date", schema: z.string().min(1, "Data obrigatória"), defaultValue: "" },
        { name: "mother_occupation", label: "Ocupação da Mãe", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        {
            name: "prenatal_visits",
            label: "Número de Consultas de Pré-Natal",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - Uma", value: "1" },
                { label: "2 - Duas", value: "2" },
                { label: "3 - De 3 a 5", value: "3" },
                { label: "4 - 6 e mais", value: "4" },
                { label: "5 - Nenhuma", value: "5" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        {
            name: "mother_tetanus_vaccination",
            label: "Antecedentes Vacinais Contra Tétano",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - Vacinada (comprovado pelo cartão)", value: "1" },
                { label: "2 - Não Vacinada", value: "2" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        { name: "dt_vaccine_dose_1", label: "Data da 1ª Dose", kind: "date", schema: optionalTextSchema, defaultValue: "", requiredWhen: [{ field: "mother_tetanus_vaccination", values: ["1"] }] },
        { name: "dt_vaccine_dose_2", label: "Data da 2ª Dose", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "dt_vaccine_dose_3", label: "Data da 3ª Dose", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "dt_vaccine_last_booster", label: "Data do Último Reforço", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "mother_age", label: "Idade da Mãe", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        {
            name: "pregnancies_number",
            label: "Número de Gestações (incluindo a atual)",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - Uma", value: "1" },
                { label: "2 - Duas", value: "2" },
                { label: "3 - Três", value: "3" },
                { label: "4 - Quatro", value: "4" },
                { label: "5 - Cinco e mais", value: "5" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        {
            name: "mother_education_level",
            label: "Escolaridade da Mãe",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "0 - Analfabeto", value: "0" },
                { label: "1 - 1ª a 4ª série incompleta do EF", value: "1" },
                { label: "2 - 4ª série completa do EF", value: "2" },
                { label: "3 - 5ª a 8ª série incompleta do EF", value: "3" },
                { label: "4 - Ensino fundamental completo", value: "4" },
                { label: "5 - Ensino médio incompleto", value: "5" },
                { label: "6 - Ensino médio completo", value: "6" },
                { label: "7 - Educação superior incompleta", value: "7" },
                { label: "8 - Educação superior completa", value: "8" },
                { label: "9 - Ignorado", value: "9" },
                { label: "10 - Não se aplica", value: "10" },
            ],
        },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 4. ANTECEDENTES EPIDEMIOLÓGICOS (RN)
// -----------------------------------------------------------------------------
const newbornEpidemiologicalSection = {
    id: "newborn_epidemiological",
    title: "Antecedentes Epidemiológicos (RN)",
    description: "Condições do parto e amamentação do recém-nascido.",
    columns: 3,
    fields: [
        {
            name: "birth_place",
            label: "Local de Ocorrência do Parto",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - Hospital", value: "1" },
                { label: "2 - Domicílio", value: "2" },
                { label: "3 - Casa de Parto", value: "3" },
                { label: "4 - Outro", value: "4" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        { name: "birth_place_other", label: "Se outro local do parto, qual?", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        {
            name: "birth_attendant",
            label: "Parto Atendido Por",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - Médico", value: "1" },
                { label: "2 - Enfermeiro", value: "2" },
                { label: "3 - Auxiliar de Enfermagem", value: "3" },
                { label: "4 - Parteira Treinada", value: "4" },
                { label: "5 - Parteira Não Treinada", value: "5" },
                { label: "6 - Outro", value: "6" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        { name: "birth_attendant_other", label: "Se parto atendido por outro, quem?", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "normal_suckling", label: "Sugou Normalmente Após o Nascimento", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 5. DADOS CLÍNICOS
// -----------------------------------------------------------------------------
const clinicalSection = {
    id: "clinical",
    title: "Dados Clínicos",
    description: "Sinais e sintomas apresentados pelo recém-nascido.",
    columns: 3,
    fields: [
        { name: "symp_difficulty_suckling", label: "Sintoma: Dificuldade de Mamar", kind: "select", schema: z.string().min(1, "Campo obrigatório"), defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_trismus", label: "Sintoma: Trismo", kind: "select", schema: z.string().min(1, "Campo obrigatório"), defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_neck_stiffness", label: "Sintoma: Rigidez de Nuca", kind: "select", schema: z.string().min(1, "Campo obrigatório"), defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_excessive_crying", label: "Sintoma: Choro Excessivo", kind: "select", schema: z.string().min(1, "Campo obrigatório"), defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_lip_contracture", label: "Sintoma: Contratura Labial", kind: "select", schema: z.string().min(1, "Campo obrigatório"), defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_abdominal_rigidity", label: "Sintoma: Rigidez Abdominal", kind: "select", schema: z.string().min(1, "Campo obrigatório"), defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_umbilical_inflammation", label: "Sintoma: Processo Inflamatório no Coto Umbilical", kind: "select", schema: z.string().min(1, "Campo obrigatório"), defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_opisthotonus", label: "Sintoma: Opistótono", kind: "select", schema: z.string().min(1, "Campo obrigatório"), defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_limb_rigidity", label: "Sintoma: Rigidez de Membros", kind: "select", schema: z.string().min(1, "Campo obrigatório"), defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_contracture_crises", label: "Sintoma: Crises de Contraturas", kind: "select", schema: z.string().min(1, "Campo obrigatório"), defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_others", label: "Sintoma: Outros", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_others_description", label: "Se outros sintomas, quais?", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "dt_trismus", label: "Data do Trismo", kind: "date", schema: optionalTextSchema, defaultValue: "", requiredWhen: [{ field: "symp_trismus", values: ["yes"] }] },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 6. ATENDIMENTO
// -----------------------------------------------------------------------------
const careSection = {
    id: "care",
    title: "Atendimento",
    description: "Origem do caso, hospitalização e cobertura da atenção básica.",
    columns: 3,
    fields: [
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
        { name: "hospitalized", label: "Ocorreu Hospitalização?", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        {
            name: "residence_coverage",
            label: "Local de residência coberto pelo",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - PACS", value: "1" },
                { label: "2 - PSF", value: "2" },
                { label: "3 - PACS/PSF", value: "3" },
                { label: "4 - Nenhum", value: "4" },
                { label: "5 - Outro", value: "5" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        { name: "residence_coverage_other", label: "Se outra cobertura, qual?", kind: "text", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 7. MEDIDAS DE CONTROLE
// -----------------------------------------------------------------------------
const controlMeasuresSection = {
    id: "control_measures",
    title: "Medidas de Controle",
    description: "Medidas adotadas diante da ocorrência do caso.",
    columns: 3,
    fields: [
        { name: "measure_mother_vaccination", label: "Medida Adotada: Atualização do Esquema Vacinal da Mãe", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "measure_midwife_training", label: "Medida Adotada: Cadastro e Capacitação de Parteiras atuantes", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "measure_problem_disclosure", label: "Medida Adotada: Divulgação do problema para autoridades e profissionais de saúde", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "measure_active_search", label: "Medida Adotada: Busca Ativa de outros casos de TNN", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "measure_umbilical_care_guidance", label: "Medida Adotada: Orientação às Parturientes quanto aos cuidados com o coto umbilical", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "measure_coverage_analysis", label: "Medida Adotada: Análise da CV da área e vacinação discriminada em MIF contra o tétano", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "measure_others", label: "Medida Adotada: Outras", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "measure_others_description", label: "Se outras medidas, quais?", kind: "text", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 8. CONCLUSÃO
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
            defaultValue: "",
            options: [
                { label: "1 - Hospital", value: "1" },
                { label: "2 - Domicílio", value: "2" },
                { label: "3 - Casa de Parto", value: "3" },
                { label: "4 - Outro", value: "4" },
                { label: "9 - Ignorado", value: "9" },
            ],
            requiredWhen: [{ field: "final_classification", values: ["1"] }],
        },
        { name: "infection_place_other", label: "Se outro local provável, qual?", kind: "text", schema: optionalTextSchema, defaultValue: "" },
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
        { name: "infection_unit", label: "Unidade (Infecção)", kind: "text", schema: optionalTextSchema, defaultValue: "", requiredWhen: [{ field: "infection_place", values: ["1", "3"] }] },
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
                { label: "2 - Óbito por tétano neonatal", value: "2" },
                { label: "3 - Óbito por outras causas", value: "3" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        { name: "dt_death", label: "Data do Óbito", kind: "date", schema: optionalTextSchema, defaultValue: "", requiredWhen: [{ field: "case_evolution", values: ["2", "3"] }] },
        { name: "dt_closing", label: "Data do Encerramento", kind: "date", schema: optionalTextSchema, defaultValue: "", requiredWhen: [{ field: "final_classification", values: ["1", "2"] }] },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 9. INFORMAÇÕES COMPLEMENTARES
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
    motherEpidemiologicalSection,
    newbornEpidemiologicalSection,
    clinicalSection,
    careSection,
    controlMeasuresSection,
    conclusionSection,
    additionalInformationSection,
] as const satisfies readonly NotificationSectionDefinition[];

export const neonatalTetanusNotificationDefinition = defineNotificationType({
    id: 137,
    slug: "neonatal_tetanus",
    label: "Tétano Neonatal",
    description: "Ficha de investigação para Tétano Neonatal (CID10 A33). Caso suspeito: Todo recém-nascido que nasce bem, suga normalmente e que entre o 2º e o 28º dia após o nascimento apresenta dificuldade para sugar, irritabilidade e choro constante, independente do estado vacinal da mãe, do local e das condições do parto; ou óbito por causa desconhecida em recém-nascido entre o 2º e o 28º dia de vida.",
    sections,
});
