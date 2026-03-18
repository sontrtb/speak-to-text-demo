import type { IDocument } from "@/apis/document";
import { DocumentEditor } from "@onlyoffice/document-editor-react";
import logoD2S from "@/assets/d2s_logo.png"

interface IModalDocument {
    data?: IDocument;
    mode?: "edit" | "view";
}

const pad = (n: number) => n.toString().padStart(2, '0');

const generateUniqueKey = () => {
    const d = new Date();
    return [
        d.getFullYear(),
        pad(d.getMonth() + 1),
        pad(d.getDate()),
        pad(d.getHours()),
        pad(d.getMinutes()),
        pad(d.getSeconds()),
        d.getMilliseconds()
    ].join('');
};

const detectFileType = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase() ?? '';
    const wordFormats = ['doc', 'docx', 'docm', 'dot', 'dotx', 'dotm', 'odt', 'fodt', 'ott', 'rtf', 'txt', 'html', 'htm', 'mht', 'pdf', 'djvu', 'fb2', 'epub', 'xps', 'bm3'];
    const cellFormats = ['xls', 'xlsx', 'xlsm', 'xlt', 'xltx', 'xltm', 'ods', 'fods', 'ots', 'csv'];
    const slideFormats = ['ppt', 'pptx', 'pptm', 'pot', 'potx', 'potm', 'odp', 'fodp', 'otp'];
    const imageFormats = ['png', 'jpg'];

    let documentType = 'word';
    let fileType = extension;

    if (wordFormats.includes(extension)) {
        documentType = 'word';
    } else if (cellFormats.includes(extension)) {
        documentType = 'cell';
    } else if (slideFormats.includes(extension)) {
        documentType = 'slide';
    } else if (imageFormats.includes(extension)) {
        documentType = 'image';
    }

    if (extension === 'txt') {
        fileType = 'txt';
    } else if (extension === 'csv') {
        fileType = 'csv';
    } else if (extension === 'bm3') {
        fileType = 'docx';
    }

    return { documentType, fileType };
};

function ViewDocument(props: IModalDocument) {
    const { data, mode = "view" } = props;

    const { documentType, fileType } = detectFileType(data?.fileName ?? "");

    const fileUrl = `${import.meta.env.VITE_API_URL}/File/Download/${data?.id}`;
    const saveUrl = `${import.meta.env.VITE_API_URL}/OnlyOffice/CallbackWithoutError`;


    if (!data) return;

    if (documentType === "image") {
        return (
            <div className="h-full">
                <img
                    className="auto max-w-[70vw] max-h-[80vh] m-auto"
                    src={`${import.meta.env.VITE_API_URL}/File/Image/${data.id}`}
                />
            </div>
        )
    }

    return (
        <div
            className="h-full relative"
            key={props.data?.id}
        >
            <img
                src={logoD2S}
                className="absolute top-0 left-0 bg-white h-8 w-26 p-2"
            />
            <DocumentEditor
                id="docxEditor"
                documentServerUrl={import.meta.env.VITE_API_ONLY_OFFICE_URL}
                config={{
                    documentType: documentType,
                    type: "desktop",
                    document: {
                        fileType: fileType,
                        key: generateUniqueKey(),
                        title: data.fileName,
                        url: fileUrl,
                    },
                    editorConfig: {
                        mode: mode,
                        lang: "en",
                        callbackUrl: mode === "edit" ? saveUrl : "",
                        user: {
                            id: "onlyOffice",
                            name: "Only Office"
                        },
                        customization: {
                            compactToolbar: false,
                            toolbarNoTabs: false,
                            autosave: false,
                            forcesave: false,
                            comments: false,
                            showReviewChanges: false,
                            spellcheck: false,
                            zoom: 80,
                            hideRightMenu: true,
                            uiTheme: "classic",
                        },
                    },
                }}
            />
        </div>
    );
}

export default ViewDocument;