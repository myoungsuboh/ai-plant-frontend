<template>
  <div class="panel">
    <div class="panel-title">
      <v-icon size="14" color="error">mdi-shield-alert-outline</v-icon>
      Remote Emergency Control · POL-02 ≤3s · 4-eyes
    </div>
    <div class="panel-body">
      <div v-if="!plant.pendingCommand">
        <v-btn
          block size="x-large" class="danger-button mb-3"
          @click="dialog = true"
          :disabled="plant.plant?.operationalStatus === 'EMERGENCY_SHUTDOWN'"
        >
          <v-icon start size="22">mdi-power-off</v-icon>
          INITIATE EMERGENCY SHUTDOWN (ESD)
        </v-btn>
      </div>

      <v-alert v-else type="warning" variant="tonal" density="compact" class="mb-3">
        <div class="font-weight-bold mb-1 mono">
          <v-icon start size="14">mdi-account-clock</v-icon>
          PENDING APPROVAL · 4-EYES PRINCIPLE
        </div>
        <div class="text-caption">
          <span class="mono">{{ plant.pendingCommand.commandId }}</span><br />
          Issued by <b>{{ plant.pendingCommand.issuedBy }}</b> — awaiting independent supervisor.
        </div>
        <div class="mt-2" v-if="canApprove">
          <v-btn size="small" color="error" @click="approve" :loading="approving">
            <v-icon start size="14">mdi-check-bold</v-icon> APPROVE & EXECUTE
          </v-btn>
        </div>
        <div class="mt-2" v-else>
          <v-chip size="small" color="info" variant="tonal" class="mono">Login as supervisor to approve</v-chip>
        </div>
      </v-alert>

      <v-divider class="my-3" />

      <div class="text-caption text-medium-emphasis mb-2" style="letter-spacing: 0.12em;">OPERATIONAL DRILLS</div>
      <v-row dense>
        <v-col cols="6">
          <v-btn block variant="tonal" color="warning" size="small" @click="simulateEdge" :loading="simulating">
            <v-icon start size="14">mdi-broadcast-off</v-icon> Sim Comm Loss
          </v-btn>
        </v-col>
        <v-col cols="6">
          <v-btn block variant="tonal" color="success" size="small" @click="resume" :loading="resuming"
            :disabled="plant.plant?.operationalStatus === 'NORMAL'">
            <v-icon start size="14">mdi-restart</v-icon> Resume Normal
          </v-btn>
        </v-col>
      </v-row>
    </div>

    <v-dialog v-model="dialog" width="520">
      <div class="panel">
        <div class="panel-title">
          <v-icon size="14" color="error">mdi-shield-key</v-icon>
          ESD Confirmation · POL-05 HSM Signature
        </div>
        <div class="panel-body pa-6">
          <v-alert type="error" variant="tonal" density="compact" class="mb-4">
            This will issue a SIL-3 remote shutdown command to <b>{{ plant.plantId }}</b>.<br />
            The command will be HSM-signed and require a second supervisor's approval within 30 seconds.
          </v-alert>
          <v-text-field
            v-model="reason" label="Reason (required, audit-logged)"
            prepend-inner-icon="mdi-comment-text-outline"
          />
          <v-text-field
            v-model="pin" type="password" label="Operator PIN (HSM challenge)"
            prepend-inner-icon="mdi-key-variant"
          />
          <v-alert v-if="error" type="error" variant="tonal" density="compact" class="mb-2 mono">{{ error }}</v-alert>
          <div class="d-flex" style="gap: 8px;">
            <v-btn variant="outlined" @click="dialog = false">Cancel</v-btn>
            <v-spacer />
            <v-btn class="danger-button" @click="issue" :loading="issuing" :disabled="!reason || !pin">
              <v-icon start size="14">mdi-shield-check</v-icon> Sign & Submit
            </v-btn>
          </div>
        </div>
      </div>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { usePlantStore } from '../stores/plant';
import { useAuthStore } from '../stores/auth';

const plant = usePlantStore();
const auth = useAuthStore();

const dialog = ref(false);
const reason = ref('');
const pin = ref('');
const error = ref('');
const issuing = ref(false);
const approving = ref(false);
const simulating = ref(false);
const resuming = ref(false);

const canApprove = computed(() => {
  if (!plant.pendingCommand) return false;
  if (!['SUPERVISOR', 'SYSTEM_ADMIN'].includes(auth.user?.role)) return false;
  return plant.pendingCommand.issuedBy !== auth.user?.username;
});

async function issue() {
  error.value = '';
  issuing.value = true;
  try {
    await plant.issueEsd(reason.value, pin.value);
    dialog.value = false;
    reason.value = '';
    pin.value = '';
  } catch (e) {
    error.value = e.message;
  } finally {
    issuing.value = false;
  }
}

async function approve() {
  approving.value = true;
  try {
    await plant.approveEsd(plant.pendingCommand.commandId);
  } catch (e) {
    alert(e.message);
  } finally {
    approving.value = false;
  }
}

async function simulateEdge() {
  simulating.value = true;
  try { await plant.simulateEdgeAutonomous(); } finally { simulating.value = false; }
}

async function resume() {
  resuming.value = true;
  try { await plant.resumeNormal(); } finally { resuming.value = false; }
}
</script>
