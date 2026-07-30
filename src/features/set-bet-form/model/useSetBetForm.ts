import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useSetBetMutation } from "@/entities/bet/model/queries";
import { ApiError } from "@/shared/api/http-client";
import { toast } from "@/features/toast/model/toast-store";
import { buildSetBetSchema, type BetPriceLimits, type SetBetFormValues } from "./schema";

interface UseSetBetFormArgs {
  auctionUuid: string;
  limits: BetPriceLimits;
  onSuccess: () => void;
}

export function useSetBetForm({ auctionUuid, limits, onSuccess }: UseSetBetFormArgs) {
  const mutation = useSetBetMutation(auctionUuid);

  const form = useForm<SetBetFormValues>({
    resolver: zodResolver(buildSetBetSchema(limits)),
    defaultValues: { price: limits.current ?? undefined },
    mode: "onSubmit",
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await mutation.mutateAsync({ price: values.price });
      toast.success("Ставка успешно принята");
      onSuccess();
    } catch (error) {
      if (error instanceof ApiError && error.isValidationError) {
        if (error.errors?.length) {
          for (const fieldError of error.errors) {
            form.setError("price", { type: "server", message: fieldError.message });
          }
        } else {
          form.setError("price", { type: "server", message: error.message });
        }
        toast.error(error.message);
        return;
      }

      const message = error instanceof ApiError ? error.message : "Не удалось отправить ставку. Попробуйте ещё раз.";
      toast.error(message);
    }
  });

  return { form, onSubmit, isSubmitting: mutation.isPending };
}
