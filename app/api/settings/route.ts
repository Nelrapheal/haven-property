import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { isValidHttpUrl } from '@/lib/property-logic';
import { mutateStore, readStore } from '@/lib/server-store';
import { AgentProfile } from '@/lib/types';

export async function GET() {
  const store = await readStore();
  return NextResponse.json({ agentProfile: store.agentProfile });
}

export async function PATCH(req: NextRequest) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const patch = (await req.json()) as Partial<AgentProfile>;
    const updated = await mutateStore((state) => {
      const existing = state.agentProfile;
      const safePhoto =
        patch.profilePhotoUrl &&
        (patch.profilePhotoUrl.startsWith('/') || isValidHttpUrl(patch.profilePhotoUrl))
          ? patch.profilePhotoUrl
          : existing.profilePhotoUrl;

      const nextProfile: AgentProfile = {
        ...existing,
        businessName: patch.businessName?.trim() || existing.businessName,
        tagline: patch.tagline?.trim() || existing.tagline,
        agentName: patch.agentName?.trim() || existing.agentName,
        roleTitle: patch.roleTitle?.trim() || existing.roleTitle,
        profilePhotoUrl: safePhoto,
        phoneNumber: patch.phoneNumber?.trim() || existing.phoneNumber,
        whatsappNumber: patch.whatsappNumber?.trim() || existing.whatsappNumber,
        email: patch.email?.trim() || existing.email,
        officeAddress: patch.officeAddress?.trim() || existing.officeAddress,
        businessDescription: patch.businessDescription?.trim() || existing.businessDescription,
        servicesOffered: Array.isArray(patch.servicesOffered)
          ? patch.servicesOffered.map((s) => s.trim()).filter(Boolean)
          : existing.servicesOffered,
        serviceLocations: Array.isArray(patch.serviceLocations)
          ? patch.serviceLocations.map((s) => s.trim()).filter(Boolean)
          : existing.serviceLocations,
        businessHours: patch.businessHours?.trim() || existing.businessHours,
        socialLinks: {
          instagram: isValidHttpUrl(patch.socialLinks?.instagram)
            ? patch.socialLinks?.instagram
            : patch.socialLinks?.instagram === ''
              ? undefined
              : existing.socialLinks.instagram,
          facebook: isValidHttpUrl(patch.socialLinks?.facebook)
            ? patch.socialLinks?.facebook
            : patch.socialLinks?.facebook === ''
              ? undefined
              : existing.socialLinks.facebook,
          linkedin: isValidHttpUrl(patch.socialLinks?.linkedin)
            ? patch.socialLinks?.linkedin
            : patch.socialLinks?.linkedin === ''
              ? undefined
              : existing.socialLinks.linkedin,
          x: isValidHttpUrl(patch.socialLinks?.x)
            ? patch.socialLinks?.x
            : patch.socialLinks?.x === ''
              ? undefined
              : existing.socialLinks.x,
        },
      };

      return {
        state: { ...state, agentProfile: nextProfile },
        result: nextProfile,
      };
    });

    return NextResponse.json({ agentProfile: updated });
  } catch {
    return NextResponse.json({ error: 'Invalid settings update.' }, { status: 400 });
  }
}
