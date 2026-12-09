"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { InputHTMLAttributes } from "react";

type InputPasswordProps = InputHTMLAttributes<HTMLInputElement>;

export default function InputPassword({ className, ...props }: InputPasswordProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative">
      <Input {...props} type={showPassword ? "text" : "password"} className={`pr-11 ${className ?? ""}`} />

      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => setShowPassword((prev) => !prev)}
        className="cursor-pointer absolute right-1 top-1/2 -translate-y-1/2 size-8 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
        tabIndex={-1}
        aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
      >
        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
      </Button>
    </div>
  );
}
