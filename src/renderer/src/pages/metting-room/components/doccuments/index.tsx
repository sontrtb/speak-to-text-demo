import { EType } from "@/apis/document"
import type { IDocument } from "@/apis/document";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import DocumentContent from "./document-content"
import { cn } from "@/lib/utils"
import { useState } from "react"
import ViewDocument from "@/components/view-document";
import { X } from "lucide-react";

function Documents() {
    const [docSelected, setDocSelected] = useState<IDocument[]>([])
    const [tabDocSelected, setTabDocSelected] = useState<string>()

    const isDocSelected = docSelected.length > 0

    const onSelectDoc = (doc: IDocument) => {
        if (!docSelected.find(d => d.id === doc.id)) {
            setDocSelected(pre => [...pre, doc])
            setTabDocSelected(doc.id)
        } else {
            setTabDocSelected(doc.id)
        }
    }

    const onDeleteSelectDoc = (doc: IDocument) => {
        const newDocSelected = docSelected.filter(d => d.id !== doc.id)
        setDocSelected(newDocSelected)
        setTabDocSelected(newDocSelected[0]?.id)
    }

    return (
        <div className={cn(
            "px-6 h-[calc(100vh-150px)]",
            !isDocSelected ? "mt-4 flex justify-center" : "grid grid-cols-4 gap-4"
        )}>
            <div className="col-span-3 mt-4">
                <Tabs value={tabDocSelected} onValueChange={setTabDocSelected} className="h-full">
                    {
                        docSelected.length > 0 &&
                        <TabsList>
                            {
                                docSelected.map(doc => (
                                    <TabsTrigger key={doc.id} value={doc.id}>
                                        {doc.fileName}
                                        <button
                                            className="cursor-pointer"
                                            onClick={() => onDeleteSelectDoc(doc)}
                                        >
                                            <X />
                                        </button>
                                    </TabsTrigger>
                                ))
                            }
                        </TabsList>
                    }

                    {
                        docSelected.map(doc => (
                            <TabsContent
                                value={doc.id}
                                key={doc.id}
                                forceMount
                                className="data-[state=inactive]:hidden"
                            >
                                <ViewDocument
                                    data={doc}
                                />
                            </TabsContent>
                        ))
                    }
                </Tabs>
            </div>
            <div className={cn(isDocSelected ? "w-full" : "w-4xl")}>
                <DocumentContent
                    type={EType.shared}
                    selectDoc={onSelectDoc}
                />

                {/* <Tabs defaultValue={EType.shared.toString()}>
                    <CardHeader className="flex justify-center">
                            <TabsList >
                                <TabsTrigger value={EType.shared.toString()}> Văn bản chung</TabsTrigger>
                                <TabsTrigger value={EType.individual.toString()}>Văn bản cá nhân</TabsTrigger>
                            </TabsList>
                        </CardHeader>

                    <TabsContent value={EType.shared.toString()}>
                        <DocumentContent
                            type={EType.shared}
                            selectDoc={onSelectDoc}
                        />
                    </TabsContent>
                    <TabsContent value={EType.individual.toString()}>
                        <DocumentContent
                            type={EType.individual}
                            selectDoc={onSelectDoc}
                        />
                    </TabsContent>
                </Tabs> */}
            </div>
        </div >
    )
}

export default Documents