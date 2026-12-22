import React from "react";
import { NextDay } from "./nextDay";
import PayTexes from "./PayTexes";
import Business from "./business";
import { InfoPage } from "./Info";
import { useCentralStore } from "../stores/useCentralStore";



export default function Buttons() {
  // const { dados } = useContext(CentraldeDadosContext);
 const dia = useCentralStore((s) => s.dia);
  return (
    <div className="flex items-center w-full h-full mr-[50px]">
      <div className="flex items-center gap-[10px] w-full">

        <NextDay />

        <PayTexes />

        {dia < 270 && (
          <Business />
        )}

        {dia >= 270 && (
          <>
            <Business />
            <InfoPage />
          </>
        )}

      </div>
    </div>
  );
}
