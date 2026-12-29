"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import * as React from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { createTrackerAction } from "@/features/job-tracker/actions";

import { type CreateTrackerFormValues, createTrackerSchema } from "../schemas";

export function CreateTrackerDialog({
  trigger,
}: {
  trigger?: React.ReactElement;
}) {
  const [open, setOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const queryClient = useQueryClient();

  const form = useForm<CreateTrackerFormValues>({
    resolver: zodResolver(createTrackerSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  async function onSubmit(values: CreateTrackerFormValues) {
    try {
      setIsLoading(true);
      await createTrackerAction(values);
      toast.success("Pelacak lamaran dibuat");
      queryClient.invalidateQueries({ queryKey: ["trackers"] });
      form.reset();
      setOpen(false);
    } catch {
      toast.error("Gagal membuat pelacak lamaran");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Tambah pelacak lamaran"
            className="size-8"
          >
            <Plus className="h-4 w-4" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Buat pelacak lamaran</DialogTitle>
            <DialogDescription>
              Kelompokkan lamaran sesuai kebutuhan, misalnya untuk mencari
              magang.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="py-4">
            <Field>
              <FieldLabel htmlFor="tracker-name">Nama pelacak</FieldLabel>
              <Input
                id="tracker-name"
                placeholder="Cari magang"
                {...form.register("name")}
              />
              <FieldError errors={[form.formState.errors.name]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="tracker-description">
                Deskripsi (opsional)
              </FieldLabel>
              <Input
                id="tracker-description"
                placeholder="Fokus ke posisi frontend"
                {...form.register("description")}
              />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Batal</Button>
            </DialogClose>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Menyimpan..." : "Buat pelacak"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
